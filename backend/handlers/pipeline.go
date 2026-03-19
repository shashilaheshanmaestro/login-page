package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"

	"opencode-sdlc/classifier"
	"opencode-sdlc/db"
	"opencode-sdlc/middleware"
	"opencode-sdlc/orchestrator"
	"opencode-sdlc/pipelines"
)

type PipelineHandler struct {
	orch       *orchestrator.Orchestrator
	classifier *classifier.Classifier
	repo       *db.Repository
}

func NewPipelineHandler(orch *orchestrator.Orchestrator, cls *classifier.Classifier, repo *db.Repository) *PipelineHandler {
	return &PipelineHandler{orch: orch, classifier: cls, repo: repo}
}

// POST /pipeline/start
func (h *PipelineHandler) Start(w http.ResponseWriter, r *http.Request) {
	var req struct {
		CustomerID    string   `json:"customerId"`
		Query         string   `json:"query"`
		ProjectDir    string   `json:"projectDir"`
		ForcePipeline *string  `json:"forcePipeline"`
		CustomStages  []string `json:"customStages"` // optional: override which agent stages to run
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
	var classResult *classifier.ClassifyResult
	if req.ForcePipeline != nil && *req.ForcePipeline != "" {
		classResult = &classifier.ClassifyResult{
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
	if err := h.orch.StartPipeline(r.Context(), req.CustomerID, customer.Tier, correlationID, classResult.Pipeline, req.ProjectDir, req.CustomStages); err != nil {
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

	if err := h.orch.PausePipeline(req.CorrelationID); err != nil {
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

	tmpl := pipelines.GetTemplate(pipeline.PipelineTemplate)
	stages, _ := h.repo.GetStagesByCorrelation(r.Context(), correlationID)

	stageInfos := make([]map[string]interface{}, len(tmpl.Stages))
	for i, s := range tmpl.Stages {
		info := map[string]interface{}{
			"index":  i,
			"name":   s.Name,
			"agent":  s.AgentID,
			"status": "pending",
		}
		for _, dbStage := range stages {
			if dbStage.StageIndex == i {
				info["status"] = dbStage.Status
				info["durationMs"] = dbStage.DurationMs
				break
			}
		}
		stageInfos[i] = info
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"correlationId":    correlationID,
		"pipeline":         pipeline.PipelineTemplate,
		"status":           pipeline.Status,
		"currentStageIndex": pipeline.CurrentStageIndex,
		"totalStages":      pipeline.TotalStages,
		"stages":           stageInfos,
		"gitBranch":        pipeline.GitBranch,
		"createdAt":        pipeline.CreatedAt,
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

	// If LLM returned recommended stages, use those; otherwise use all template stages
	recommendedSet := make(map[string]bool)
	if len(result.Stages) > 0 {
		for _, s := range result.Stages {
			recommendedSet[s] = true
		}
	}

	stages := make([]map[string]interface{}, len(tmpl.Stages))
	for i, s := range tmpl.Stages {
		enabled := true
		if len(recommendedSet) > 0 {
			enabled = recommendedSet[s.AgentID]
		}
		stages[i] = map[string]interface{}{
			"name":    s.Name,
			"agentId": s.AgentID,
			"enabled": enabled,
		}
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
