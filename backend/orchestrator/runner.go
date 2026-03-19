package orchestrator

import (
	"bufio"
	"context"
	"fmt"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync/atomic"
	"time"

	"opencode-sdlc/db"
	"opencode-sdlc/pipelines"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type PipelineRun struct {
	CorrelationID string
	CustomerID    string
	Tier          string
	Pipeline      *pipelines.Template
	Dir           string
	CurrentStage  int
	Status        string
	PauseFlag     atomic.Bool
	CancelFunc    context.CancelFunc
	PipelineID    primitive.ObjectID
}

func (o *Orchestrator) RunPipeline(ctx context.Context, run *PipelineRun) {
	o.activePipelines.Store(run.CorrelationID, run)
	defer o.activePipelines.Delete(run.CorrelationID)

	// Ensure project dir exists and is a git repo
	os.MkdirAll(run.Dir, 0755)
	o.ensureGitRepo(run.Dir)

	var seqCounter int64

	// Emit pipeline_start
	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID:  run.CorrelationID,
		EventType:      "pipeline_start",
		SequenceNumber: atomic.AddInt64(&seqCounter, 1),
		Timestamp:      time.Now(),
		Message:        fmt.Sprintf("Pipeline %s started with %d stages", run.Pipeline.ID, len(run.Pipeline.Stages)),
		TotalStages:    len(run.Pipeline.Stages),
	})

	startTime := time.Now()

	for i := run.CurrentStage; i < len(run.Pipeline.Stages); i++ {
		// Check pause flag
		if run.PauseFlag.Load() {
			now := time.Now()
			run.Status = "paused"
			o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
				"status":            "paused",
				"currentStageIndex": i,
				"pausedAt":          now,
			})
			o.repo.UpdateCorrelationStatus(ctx, run.CorrelationID, "paused")

			pausedAfter := i - 1
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID:    run.CorrelationID,
				EventType:        "pipeline_paused",
				SequenceNumber:   atomic.AddInt64(&seqCounter, 1),
				Timestamp:        time.Now(),
				PausedAfterStage: &pausedAfter,
				Message:          "Pipeline paused. Resume when ready.",
			})
			return
		}

		// Check context cancellation
		if ctx.Err() != nil {
			run.Status = "error"
			o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
				"status":       "error",
				"errorMessage": "Pipeline cancelled",
				"errorAt":      time.Now(),
			})
			return
		}

		stageDef := run.Pipeline.Stages[i]

		// Acquire semaphore
		o.semPool.Acquire(run.Tier)

		// Run the stage
		err := o.runStage(ctx, run, i, stageDef, &seqCounter)

		// Release semaphore
		o.semPool.Release(run.Tier)

		if err != nil {
			run.Status = "error"
			now := time.Now()
			o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
				"status":       "error",
				"errorMessage": err.Error(),
				"errorAt":      now,
			})
			o.repo.UpdateCorrelationStatus(ctx, run.CorrelationID, "error")

			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID:  run.CorrelationID,
				EventType:      "pipeline_error",
				SequenceNumber: atomic.AddInt64(&seqCounter, 1),
				Timestamp:      time.Now(),
				Message:        fmt.Sprintf("Pipeline error: %s", err.Error()),
			})
			return
		}

		// Update current stage index
		o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
			"currentStageIndex": i + 1,
		})
	}

	// Pipeline complete
	now := time.Now()
	totalDuration := now.Sub(startTime).Milliseconds()
	run.Status = "done"

	o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
		"status":      "done",
		"completedAt": now,
	})
	o.repo.UpdateCorrelationStatus(ctx, run.CorrelationID, "done")

	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID:   run.CorrelationID,
		EventType:       "pipeline_done",
		SequenceNumber:  atomic.AddInt64(&seqCounter, 1),
		Timestamp:       time.Now(),
		TotalDurationMs: &totalDuration,
		Message:         "Pipeline completed successfully",
	})
}

func (o *Orchestrator) runStage(ctx context.Context, run *PipelineRun, stageIndex int, stageDef pipelines.StageDef, seqCounter *int64) error {
	sessionID := fmt.Sprintf("%s-stage-%d", run.CorrelationID, stageIndex)
	stageStartTime := time.Now()

	// Create stage record
	stage := &db.Stage{
		CorrelationID:     run.CorrelationID,
		PipelineID:        run.PipelineID,
		StageIndex:        stageIndex,
		StageName:         stageDef.Name,
		AgentID:           stageDef.AgentID,
		OpenCodeSessionID: sessionID,
		Status:            "running",
		Prompt:            "", // Will be built from previous outputs
		StartedAt:         &stageStartTime,
	}
	if err := o.repo.CreateStage(ctx, stage); err != nil {
		return fmt.Errorf("failed to create stage record: %w", err)
	}

	// Emit stage_start
	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID:  run.CorrelationID,
		StageID:        stage.ID,
		StageIndex:     stageIndex,
		AgentID:        stageDef.AgentID,
		EventType:      "stage_start",
		StageName:      stageDef.Name,
		TotalStages:    len(run.Pipeline.Stages),
		SequenceNumber: atomic.AddInt64(seqCounter, 1),
		Timestamp:      time.Now(),
	})

	// Build prompt from previous stage outputs
	prompt := o.buildPrompt(ctx, run, stageIndex)

	// Ensure pipeline output dir exists
	pipelineDir := filepath.Join(run.Dir, "pipeline")
	os.MkdirAll(pipelineDir, 0755)

	// Execute opencode
	cmd := exec.CommandContext(ctx, "opencode", "run",
		"--session", sessionID,
		"--agent", stageDef.AgentID,
		"--dir", run.Dir,
		prompt,
	)
	cmd.Dir = run.Dir

	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return fmt.Errorf("stdout pipe: %w", err)
	}
	stderr, err := cmd.StderrPipe()
	if err != nil {
		return fmt.Errorf("stderr pipe: %w", err)
	}

	if err := cmd.Start(); err != nil {
		return fmt.Errorf("failed to start opencode: %w", err)
	}

	// Stream stdout
	go func() {
		scanner := bufio.NewScanner(stdout)
		scanner.Buffer(make([]byte, 1024*1024), 1024*1024)
		for scanner.Scan() {
			line := scanner.Text()
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID:  run.CorrelationID,
				StageID:        stage.ID,
				StageIndex:     stageIndex,
				AgentID:        stageDef.AgentID,
				EventType:      "output",
				Source:         "stdout",
				Line:           line,
				ANSIStripped:   stripANSI(line),
				SequenceNumber: atomic.AddInt64(seqCounter, 1),
				Timestamp:      time.Now(),
			})
		}
	}()

	// Stream stderr
	go func() {
		scanner := bufio.NewScanner(stderr)
		scanner.Buffer(make([]byte, 1024*1024), 1024*1024)
		for scanner.Scan() {
			line := scanner.Text()
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID:  run.CorrelationID,
				StageID:        stage.ID,
				StageIndex:     stageIndex,
				AgentID:        stageDef.AgentID,
				EventType:      "output",
				Source:         "stderr",
				Line:           line,
				ANSIStripped:   stripANSI(line),
				SequenceNumber: atomic.AddInt64(seqCounter, 1),
				Timestamp:      time.Now(),
			})
		}
	}()

	err = cmd.Wait()

	stageEndTime := time.Now()
	durationMs := stageEndTime.Sub(stageStartTime).Milliseconds()

	if err != nil {
		o.repo.UpdateStage(ctx, stage.ID, bson.M{
			"status":       "error",
			"completedAt":  stageEndTime,
			"durationMs":   durationMs,
			"errorMessage": err.Error(),
		})

		o.emitEvent(run.CorrelationID, db.Event{
			CorrelationID:  run.CorrelationID,
			StageID:        stage.ID,
			StageIndex:     stageIndex,
			AgentID:        stageDef.AgentID,
			EventType:      "stage_done",
			StageName:      stageDef.Name,
			DurationMs:     &durationMs,
			SequenceNumber: atomic.AddInt64(seqCounter, 1),
			Timestamp:      time.Now(),
			Message:        fmt.Sprintf("Stage failed: %s", err.Error()),
		})

		return fmt.Errorf("stage %s failed: %w", stageDef.Name, err)
	}

	// Read output file if exists
	outputPath := filepath.Join(pipelineDir, stageDef.OutputFile)
	outputContent := ""
	if data, readErr := os.ReadFile(outputPath); readErr == nil {
		outputContent = string(data)
	}

	// Save agent output
	if outputContent != "" {
		o.repo.SaveAgentOutput(ctx, &db.AgentOutput{
			CorrelationID: run.CorrelationID,
			StageID:       stage.ID,
			StageIndex:    stageIndex,
			AgentID:       stageDef.AgentID,
			OutputFile:    stageDef.OutputFile,
			Content:       outputContent,
		})
	}

	// Git commit the output
	o.gitCommit(run.Dir, stageDef.Name, stageDef.AgentID)

	// Update stage as completed
	o.repo.UpdateStage(ctx, stage.ID, bson.M{
		"status":         "completed",
		"completedAt":    stageEndTime,
		"durationMs":     durationMs,
		"outputFile":     stageDef.OutputFile,
		"outputFilePath": outputPath,
	})

	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID:  run.CorrelationID,
		StageID:        stage.ID,
		StageIndex:     stageIndex,
		AgentID:        stageDef.AgentID,
		EventType:      "stage_done",
		StageName:      stageDef.Name,
		DurationMs:     &durationMs,
		OutputFile:     stageDef.OutputFile,
		SequenceNumber: atomic.AddInt64(seqCounter, 1),
		Timestamp:      time.Now(),
	})

	return nil
}

func (o *Orchestrator) buildPrompt(ctx context.Context, run *PipelineRun, currentStageIndex int) string {
	// Get the initial query from correlation
	corr, err := o.repo.GetCorrelation(ctx, run.CorrelationID)
	if err != nil {
		return ""
	}

	var sb strings.Builder
	sb.WriteString(fmt.Sprintf("Original request: %s\n\n", corr.OriginalQuery))

	// Append previous stage outputs
	if currentStageIndex > 0 {
		for i := 0; i < currentStageIndex; i++ {
			stageDef := run.Pipeline.Stages[i]
			outputPath := filepath.Join(run.Dir, "pipeline", stageDef.OutputFile)
			if data, err := os.ReadFile(outputPath); err == nil {
				sb.WriteString(fmt.Sprintf("--- Output from stage '%s' (%s) ---\n", stageDef.Name, stageDef.AgentID))
				sb.WriteString(string(data))
				sb.WriteString("\n\n")
			}
		}
	}

	return sb.String()
}

func (o *Orchestrator) ensureGitRepo(dir string) {
	// Check if already a git repo
	check := exec.Command("git", "rev-parse", "--git-dir")
	check.Dir = dir
	if err := check.Run(); err != nil {
		// Not a git repo — initialize one
		init := exec.Command("git", "init")
		init.Dir = dir
		if err := init.Run(); err != nil {
			log.Printf("WARN: git init failed in %s: %v", dir, err)
			return
		}
		log.Printf("Initialized git repo in %s", dir)
	}
}

func (o *Orchestrator) gitCommit(dir, stageName, agentID string) {
	o.ensureGitRepo(dir)

	cmd := exec.Command("git", "add", "-A")
	cmd.Dir = dir
	if err := cmd.Run(); err != nil {
		log.Printf("WARN: git add failed in %s: %v", dir, err)
		return
	}

	msg := fmt.Sprintf("opencode: %s via %s", stageName, agentID)
	cmd = exec.Command("git", "commit", "-m", msg, "--allow-empty")
	cmd.Dir = dir
	if err := cmd.Run(); err != nil {
		log.Printf("WARN: git commit failed in %s: %v", dir, err)
	}
}

func (o *Orchestrator) emitEvent(correlationID string, event db.Event) {
	o.eventBus.Publish(correlationID, event)
}

func stripANSI(s string) string {
	var result strings.Builder
	inEscape := false
	for _, r := range s {
		if r == '\033' {
			inEscape = true
			continue
		}
		if inEscape {
			if (r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') {
				inEscape = false
			}
			continue
		}
		result.WriteRune(r)
	}
	return result.String()
}
