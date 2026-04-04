package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"

	cls "opencode-sdlc/classifier"
	"opencode-sdlc/db"
	"opencode-sdlc/middleware"
	"opencode-sdlc/orchestrator"
	"opencode-sdlc/pipelines"
)

type PipelineHandler struct {
	orch       *orchestrator.Orchestrator
	classifier *cls.Classifier
	repo       *db.Repository
}

func NewPipelineHandler(orch *orchestrator.Orchestrator, c *cls.Classifier, repo *db.Repository) *PipelineHandler {
	return &PipelineHandler{orch: orch, classifier: c, repo: repo}
}

// POST /pipeline/start
func (h *PipelineHandler) Start(w http.ResponseWriter, r *http.Request) {
	var req struct {
		CustomerID        string   `json:"customerId"`
		Query             string   `json:"query"`
		ProjectDir        string   `json:"projectDir"`
		ForcePipeline     *string  `json:"forcePipeline"`
		CustomStages      []string `json:"customStages"`
		IsExistingProject bool     `json:"isExistingProject"` // build on top of an existing codebase
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request body"})
		return
	}

	if req.CustomerID == "" || req.Query == "" || req.ProjectDir == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "customerId, query, and projectDir are required"})
		return
	}

	// Get customer
	customer, err := h.repo.GetCustomer(r.Context(), req.CustomerID)
	if err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "customer not found"})
		return
	}

	// Classify query
	var classResult *cls.ClassifyResult
	if req.ForcePipeline != nil && *req.ForcePipeline != "" {
		classResult = &cls.ClassifyResult{
			Pipeline:   *req.ForcePipeline,
			Confidence: 1.0,
			Reason:     "Manually selected",
		}
	} else {
		classResult, err = h.classifier.Classify(r.Context(), req.Query)
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "classification failed"})
			return
		}
	}

	// Check tier access
	if !pipelines.IsTierAllowed(classResult.Pipeline, customer.Tier) {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "pipeline not available for your tier"})
		return
	}

	// Generate correlation ID
	correlationID := middleware.GenerateCorrelationID()

	// Create correlation record
	correlation := &db.Correlation{
		CorrelationID:            correlationID,
		CustomerID:               req.CustomerID,
		OriginalQuery:            req.Query,
		ClassifiedPipeline:       classResult.Pipeline,
		ClassificationConfidence: classResult.Confidence,
		ClassificationReason:     classResult.Reason,
		Status:                   "running",
	}
	if err := h.repo.CreateCorrelation(r.Context(), correlation); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to create correlation"})
		return
	}

	// Start the pipeline
	if err := h.orch.StartPipeline(r.Context(), req.CustomerID, customer.Tier, correlationID, classResult.Pipeline, req.ProjectDir, req.CustomStages, req.IsExistingProject); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	// Build stage names
	tmpl := pipelines.GetTemplate(classResult.Pipeline)
	stages := make([]string, len(tmpl.Stages))
	for i, s := range tmpl.Stages {
		stages[i] = s.AgentID
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"correlationId": correlationID,
		"pipeline":      classResult.Pipeline,
		"stages":        stages,
		"confidence":    classResult.Confidence,
		"streamUrl":     "/pipeline/stream?correlationId=" + correlationID,
	})
}

// POST /pipeline/pause
func (h *PipelineHandler) Pause(w http.ResponseWriter, r *http.Request) {
	var req struct {
		CorrelationID string `json:"correlationId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}

	if err := h.orch.PausePipeline(r.Context(), req.CorrelationID); err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": err.Error()})
		return
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"status":  "pausing",
		"message": "Pipeline will pause after current stage completes",
	})
}

// POST /pipeline/resume
func (h *PipelineHandler) Resume(w http.ResponseWriter, r *http.Request) {
	var req struct {
		CorrelationID string `json:"correlationId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}

	if err := h.orch.ResumePipeline(r.Context(), req.CorrelationID); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
		return
	}

	pipeline, _ := h.repo.GetPipeline(r.Context(), req.CorrelationID)
	tmpl := pipelines.GetTemplate(pipeline.PipelineTemplate)

	stageName := ""
	if pipeline.CurrentStageIndex < len(tmpl.Stages) {
		stageName = tmpl.Stages[pipeline.CurrentStageIndex].Name
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"status":            "resuming",
		"resumingFromStage": pipeline.CurrentStageIndex,
		"stageName":         stageName,
	})
}

// GET /pipeline/status
func (h *PipelineHandler) Status(w http.ResponseWriter, r *http.Request) {
	correlationID := r.URL.Query().Get("correlationId")
	if correlationID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "correlationId required"})
		return
	}

	pipeline, err := h.repo.GetPipeline(r.Context(), correlationID)
	if err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "pipeline not found"})
		return
	}

	dbStages, _ := h.repo.GetStagesByCorrelation(r.Context(), correlationID)

	// Index DB stages by their position for quick lookup
	dbByIndex := make(map[int]db.Stage, len(dbStages))
	for _, s := range dbStages {
		dbByIndex[s.StageIndex] = s
	}

	// Build agentID→display name from the template (best effort)
	tmpl := pipelines.GetTemplate(pipeline.PipelineTemplate)
	agentName := make(map[string]string)
	if tmpl != nil {
		for _, s := range tmpl.Stages {
			agentName[s.AgentID] = s.Name
		}
	}

	// Use the pipeline's stored effective stage list (agentIDs in order).
	// This reflects exactly which agents were enabled when the pipeline started.
	var stageInfos []map[string]interface{}

	if len(pipeline.EffectiveStages) > 0 {
		for i, agentID := range pipeline.EffectiveStages {
			name := agentName[agentID]
			if name == "" {
				name = agentID
			}
			info := map[string]interface{}{
				"index":  i,
				"name":   name,
				"agent":  agentID,
				"status": "pending",
			}
			if s, ok := dbByIndex[i]; ok {
				info["name"] = s.StageName
				info["status"] = s.Status
				info["durationMs"] = s.DurationMs
				info["cost"] = s.Cost
				info["totalTokens"] = s.TotalTokens
				info["inputTokens"] = s.InputTokens
				info["outputTokens"] = s.OutputTokens
			}
			stageInfos = append(stageInfos, info)
		}
	} else if tmpl != nil {
		// Fallback for older pipelines without EffectiveStages
		stageInfos = make([]map[string]interface{}, len(tmpl.Stages))
		for i, s := range tmpl.Stages {
			info := map[string]interface{}{
				"index":  i,
				"name":   s.Name,
				"agent":  s.AgentID,
				"status": "pending",
			}
			if dbS, ok := dbByIndex[i]; ok {
				info["status"] = dbS.Status
				info["durationMs"] = dbS.DurationMs
			}
			stageInfos[i] = info
		}
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"correlationId":     correlationID,
		"pipeline":          pipeline.PipelineTemplate,
		"status":            pipeline.Status,
		"currentStageIndex": pipeline.CurrentStageIndex,
		"totalStages":       pipeline.TotalStages,
		"stages":            stageInfos,
		"gitBranch":         pipeline.GitBranch,
		"isExistingProject": pipeline.IsExistingProject,
		"createdAt":         pipeline.CreatedAt,
		"usage": map[string]interface{}{
			"totalCost":    pipeline.TotalCost,
			"totalTokens":  pipeline.TotalTokens,
			"inputTokens":  pipeline.InputTokens,
			"outputTokens": pipeline.OutputTokens,
		},
	})
}

// GET /pipeline/list
func (h *PipelineHandler) List(w http.ResponseWriter, r *http.Request) {
	customerID := r.URL.Query().Get("customerId")
	status := r.URL.Query().Get("status")
	limit, _ := strconv.ParseInt(r.URL.Query().Get("limit"), 10, 64)
	offset, _ := strconv.ParseInt(r.URL.Query().Get("offset"), 10, 64)

	if limit <= 0 {
		limit = 20
	}

	pipelinesList, total, err := h.repo.ListPipelines(r.Context(), customerID, status, limit, offset)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to list pipelines"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"pipelines": pipelinesList,
		"total":     total,
		"limit":     limit,
		"offset":    offset,
	})
}

// GET /pipeline/stats
func (h *PipelineHandler) Stats(w http.ResponseWriter, r *http.Request) {
	customerID := r.URL.Query().Get("customerId")

	statusCounts, err := h.repo.CountPipelinesByStatus(r.Context(), customerID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to get stats"})
		return
	}

	completedToday, _ := h.repo.CountCompletedToday(r.Context(), customerID)

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"active":         statusCounts["running"],
		"paused":         statusCounts["paused"],
		"completedToday": completedToday,
		"totalDone":      statusCounts["done"],
		"errors":         statusCounts["error"],
	})
}

// POST /pipeline/context
func (h *PipelineHandler) Context(w http.ResponseWriter, r *http.Request) {
	var req struct {
		CorrelationID string `json:"correlationId"`
		Note          string `json:"note"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	if req.CorrelationID == "" || req.Note == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "correlationId and note are required"})
		return
	}

	if err := h.orch.AddContext(r.Context(), req.CorrelationID, req.Note); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"status":  "ok",
		"message": "Context note added — will be injected into all subsequent stages",
	})
}

// POST /pipeline/clarify — back-and-forth context gathering before starting a pipeline
func (h *PipelineHandler) Clarify(w http.ResponseWriter, r *http.Request) {
	var req cls.ClarifyRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.Query == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "query is required"})
		return
	}

	result, err := h.classifier.Clarify(r.Context(), req)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	writeJSON(w, http.StatusOK, result)
}

// POST /classify
func (h *PipelineHandler) Classify(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Query string `json:"query"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}

	result, err := h.classifier.Classify(r.Context(), req.Query)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "classification failed"})
		return
	}

	tmpl := pipelines.GetTemplate(result.Pipeline)

	// Load which agents are enabled in the database
	agentConfigs, err := h.repo.ListAgents(r.Context())
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to load agent configs"})
		return
	}
	enabledInDB := make(map[string]bool, len(agentConfigs))
	for _, a := range agentConfigs {
		enabledInDB[a.AgentID] = a.Enabled
	}

	// If LLM returned recommended stages, use those; otherwise default all to enabled
	recommendedSet := make(map[string]bool)
	if len(result.Stages) > 0 {
		for _, s := range result.Stages {
			recommendedSet[s] = true
		}
	}

	// Only include stages whose agent is enabled in the DB
	var stages []map[string]interface{}
	for _, s := range tmpl.Stages {
		if !enabledInDB[s.AgentID] {
			continue // agent disabled — omit from response entirely
		}
		enabled := true
		if len(recommendedSet) > 0 {
			enabled = recommendedSet[s.AgentID]
		}
		stages = append(stages, map[string]interface{}{
			"name":    s.Name,
			"agentId": s.AgentID,
			"enabled": enabled,
		})
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"pipeline":   result.Pipeline,
		"confidence": result.Confidence,
		"reason":     result.Reason,
		"stages":     stages,
	})
}

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}
