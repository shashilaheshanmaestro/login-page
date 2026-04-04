package orchestrator

import (
	"context"
	"fmt"
	"sync"
	"time"

	"opencode-sdlc/db"
	"opencode-sdlc/pipelines"

	"go.mongodb.org/mongo-driver/bson"
)

type Orchestrator struct {
	repo            *db.Repository
	eventBus        *EventBus
	semPool         *SemaphorePool
	activePipelines sync.Map // correlationId → *PipelineRun
}

func New(repo *db.Repository, eventBus *EventBus, semPool *SemaphorePool) *Orchestrator {
	return &Orchestrator{
		repo:     repo,
		eventBus: eventBus,
		semPool:  semPool,
	}
}

func (o *Orchestrator) StartPipeline(ctx context.Context, customerID, tier, correlationID, pipelineID, projectDir string, customStages []string, isExistingProject bool) error {
	tmpl := pipelines.GetTemplate(pipelineID)
	if tmpl == nil {
		return fmt.Errorf("unknown pipeline: %s", pipelineID)
	}

	if !pipelines.IsTierAllowed(pipelineID, tier) {
		return fmt.Errorf("pipeline %s not allowed for tier %s", pipelineID, tier)
	}

	// Build the set of enabled agent IDs from the database
	agentConfigs, err := o.repo.ListAgents(ctx)
	if err != nil {
		return fmt.Errorf("failed to load agent configs: %w", err)
	}
	enabledAgents := make(map[string]db.AgentConfig, len(agentConfigs))
	for _, a := range agentConfigs {
		if a.Enabled {
			enabledAgents[a.AgentID] = a
		}
	}

	// Filter template stages: keep only enabled agents, then apply any customStages override
	customSet := make(map[string]bool, len(customStages))
	for _, s := range customStages {
		customSet[s] = true
	}

	filtered := &pipelines.Template{ID: tmpl.ID, MinTier: tmpl.MinTier}
	for _, stage := range tmpl.Stages {
		if _, enabled := enabledAgents[stage.AgentID]; !enabled {
			continue // agent disabled in DB — skip
		}
		if len(customSet) > 0 && !customSet[stage.AgentID] {
			continue // caller explicitly excluded this stage
		}
		filtered.Stages = append(filtered.Stages, stage)
	}
	if len(filtered.Stages) == 0 {
		return fmt.Errorf("no valid stages selected")
	}
	effectiveTmpl := filtered

	effectiveAgentIDs := make([]string, len(effectiveTmpl.Stages))
	for i, s := range effectiveTmpl.Stages {
		effectiveAgentIDs[i] = s.AgentID
	}

	pipeline := &db.Pipeline{
		CorrelationID:     correlationID,
		CustomerID:        customerID,
		Tier:              tier,
		PipelineTemplate:  pipelineID,
		ProjectDir:        projectDir,
		Status:            "running",
		CurrentStageIndex: 0,
		TotalStages:       len(effectiveTmpl.Stages),
		GitBranch:         fmt.Sprintf("opencode/%s", correlationID),
		IsExistingProject: isExistingProject,
		EffectiveStages:   effectiveAgentIDs,
	}

	if err := o.repo.CreatePipeline(ctx, pipeline); err != nil {
		return fmt.Errorf("failed to create pipeline: %w", err)
	}

	pipelineCtx, cancel := context.WithCancel(context.Background())
	run := &PipelineRun{
		CorrelationID:     correlationID,
		CustomerID:        customerID,
		Tier:              tier,
		Pipeline:          effectiveTmpl,
		Dir:               projectDir,
		CurrentStage:      0,
		Status:            "running",
		CancelFunc:        cancel,
		PipelineID:        pipeline.ID,
		IsExistingProject: isExistingProject,
	}

	go o.RunPipeline(pipelineCtx, run)

	return nil
}

func (o *Orchestrator) PausePipeline(ctx context.Context, correlationID string) error {
	val, ok := o.activePipelines.Load(correlationID)
	if !ok {
		return fmt.Errorf("pipeline %s not found or not running", correlationID)
	}
	run := val.(*PipelineRun)
	run.PauseFlag.Store(true)

	// Update DB immediately so ResumePipeline can proceed without a race condition
	// where the goroutine hasn't written "paused" yet when the client calls resume.
	o.repo.UpdatePipeline(ctx, correlationID, bson.M{"status": "paused", "pausedAt": time.Now()})
	o.repo.UpdateCorrelationStatus(ctx, correlationID, "paused")

	// Cancel the context to kill the running opencode subprocess
	if run.CancelFunc != nil {
		run.CancelFunc()
	}
	return nil
}

func (o *Orchestrator) ResumePipeline(ctx context.Context, correlationID string) error {
	// Load pipeline state from MongoDB
	pipeline, err := o.repo.GetPipeline(ctx, correlationID)
	if err != nil {
		return fmt.Errorf("pipeline not found: %w", err)
	}

	if pipeline.Status != "paused" {
		return fmt.Errorf("pipeline is not paused (status: %s)", pipeline.Status)
	}

	tmpl := pipelines.GetTemplate(pipeline.PipelineTemplate)
	if tmpl == nil {
		return fmt.Errorf("unknown pipeline template: %s", pipeline.PipelineTemplate)
	}

	now := time.Now()
	o.repo.UpdatePipeline(ctx, correlationID, bson.M{
		"status":    "running",
		"resumedAt": now,
	})
	o.repo.UpdateCorrelationStatus(ctx, correlationID, "running")

	pipelineCtx, cancel := context.WithCancel(context.Background())
	run := &PipelineRun{
		CorrelationID:     correlationID,
		CustomerID:        pipeline.CustomerID,
		Tier:              pipeline.Tier,
		Pipeline:          tmpl,
		Dir:               pipeline.ProjectDir,
		CurrentStage:      pipeline.CurrentStageIndex,
		Status:            "running",
		CancelFunc:        cancel,
		PipelineID:        pipeline.ID,
		ContextNotes:      pipeline.ContextNotes,
		IsExistingProject: pipeline.IsExistingProject,
	}

	go o.RunPipeline(pipelineCtx, run)

	return nil
}

// AddContext appends a user note to the pipeline. It is persisted to DB and
// injected into every subsequent stage's prompt, even if the pipeline is paused.
func (o *Orchestrator) AddContext(ctx context.Context, correlationID, note string) error {
	// Always persist to DB so the note survives pause/resume
	if err := o.repo.AppendContextNote(ctx, correlationID, note); err != nil {
		return fmt.Errorf("failed to persist context note: %w", err)
	}

	// If pipeline is currently running, also update the in-memory run so the
	// next stage picks it up immediately without needing a resume cycle
	if val, ok := o.activePipelines.Load(correlationID); ok {
		run := val.(*PipelineRun)
		run.appendContextNote(note)
	}

	return nil
}

func (o *Orchestrator) GetEventBus() *EventBus {
	return o.eventBus
}

func (o *Orchestrator) GetRepo() *db.Repository {
	return o.repo
}
