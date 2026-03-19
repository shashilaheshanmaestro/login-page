package orchestrator

import (
	"context"
	"fmt"
	"log"
	"net"
	"os"
	"os/exec"
	"strings"
	"sync/atomic"
	"time"

	"opencode-sdlc/db"
	"opencode-sdlc/pipelines"

	opencode "github.com/sst/opencode-sdk-go"
	"github.com/sst/opencode-sdk-go/option"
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

type openCodeServer struct {
	cmd    *exec.Cmd
	port   int
	client *opencode.Client
}

func (o *Orchestrator) RunPipeline(ctx context.Context, run *PipelineRun) {
	o.activePipelines.Store(run.CorrelationID, run)
	defer o.activePipelines.Delete(run.CorrelationID)

	os.MkdirAll(run.Dir, 0755)
	o.ensureGitRepo(run.Dir)

	var seqCounter int64

	server, err := o.startOpenCodeServer(ctx, run.Dir)
	if err != nil {
		log.Printf("ERROR: failed to start opencode server: %v", err)
		o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
			"status": "error", "errorMessage": err.Error(), "errorAt": time.Now(),
		})
		o.repo.UpdateCorrelationStatus(ctx, run.CorrelationID, "error")
		o.emitEvent(run.CorrelationID, db.Event{
			CorrelationID: run.CorrelationID, EventType: "pipeline_error",
			SequenceNumber: atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
			Message: fmt.Sprintf("Failed to start opencode server: %v", err),
		})
		return
	}
	defer o.stopOpenCodeServer(server)

	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID: run.CorrelationID, EventType: "pipeline_start",
		SequenceNumber: atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
		Message:     fmt.Sprintf("Pipeline %s started with %d stages", run.Pipeline.ID, len(run.Pipeline.Stages)),
		TotalStages: len(run.Pipeline.Stages),
	})

	startTime := time.Now()

	for i := run.CurrentStage; i < len(run.Pipeline.Stages); i++ {
		if run.PauseFlag.Load() {
			now := time.Now()
			run.Status = "paused"
			o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
				"status": "paused", "currentStageIndex": i, "pausedAt": now,
			})
			o.repo.UpdateCorrelationStatus(ctx, run.CorrelationID, "paused")
			pausedAfter := i - 1
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, EventType: "pipeline_paused",
				SequenceNumber: atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
				PausedAfterStage: &pausedAfter, Message: "Pipeline paused. Resume when ready.",
			})
			return
		}

		if ctx.Err() != nil {
			run.Status = "error"
			o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
				"status": "error", "errorMessage": "Pipeline cancelled", "errorAt": time.Now(),
			})
			return
		}

		stageDef := run.Pipeline.Stages[i]
		o.semPool.Acquire(run.Tier)
		err := o.runStage(ctx, run, server, i, stageDef, &seqCounter)
		o.semPool.Release(run.Tier)

		if err != nil {
			run.Status = "error"
			o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
				"status": "error", "errorMessage": err.Error(), "errorAt": time.Now(),
			})
			o.repo.UpdateCorrelationStatus(ctx, run.CorrelationID, "error")
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, EventType: "pipeline_error",
				SequenceNumber: atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
				Message: fmt.Sprintf("Pipeline error: %s", err.Error()),
			})
			return
		}

		o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
			"currentStageIndex": i + 1,
		})
	}

	now := time.Now()
	totalDuration := now.Sub(startTime).Milliseconds()
	run.Status = "done"
	o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{"status": "done", "completedAt": now})
	o.repo.UpdateCorrelationStatus(ctx, run.CorrelationID, "done")
	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID: run.CorrelationID, EventType: "pipeline_done",
		SequenceNumber: atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
		TotalDurationMs: &totalDuration, Message: "Pipeline completed successfully",
	})
}

func (o *Orchestrator) startOpenCodeServer(ctx context.Context, dir string) (*openCodeServer, error) {
	port, err := getFreePort()
	if err != nil {
		return nil, fmt.Errorf("failed to find free port: %w", err)
	}

	cmd := exec.CommandContext(ctx, "opencode", "serve",
		"--port", fmt.Sprintf("%d", port),
	)
	cmd.Dir = dir
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	if err := cmd.Start(); err != nil {
		return nil, fmt.Errorf("failed to start opencode serve: %w", err)
	}

	baseURL := fmt.Sprintf("http://127.0.0.1:%d", port)
	client := opencode.NewClient(option.WithBaseURL(baseURL))

	ready := false
	for i := 0; i < 60; i++ {
		time.Sleep(1 * time.Second)
		conn, err := net.DialTimeout("tcp", fmt.Sprintf("127.0.0.1:%d", port), 500*time.Millisecond)
		if err != nil {
			if i >= 5 {
				log.Printf("Waiting for opencode server on port %d... (%d/60)", port, i+1)
			}
			continue
		}
		conn.Close()

		_, err = client.Session.List(ctx, opencode.SessionListParams{
			Directory: opencode.F(dir),
		})
		if err == nil {
			ready = true
			break
		}
		log.Printf("opencode TCP up, waiting for API on port %d... (%d/60)", port, i+1)
	}

	if !ready {
		cmd.Process.Kill()
		return nil, fmt.Errorf("opencode server failed to start on port %d after 60s", port)
	}

	log.Printf("opencode server ready on port %d for dir %s", port, dir)
	return &openCodeServer{cmd: cmd, port: port, client: client}, nil
}

func (o *Orchestrator) stopOpenCodeServer(server *openCodeServer) {
	if server.cmd != nil && server.cmd.Process != nil {
		server.cmd.Process.Kill()
		server.cmd.Wait()
		log.Printf("opencode server on port %d stopped", server.port)
	}
}

func (o *Orchestrator) runStage(ctx context.Context, run *PipelineRun, server *openCodeServer, stageIndex int, stageDef pipelines.StageDef, seqCounter *int64) error {
	stageStartTime := time.Now()

	// Create session
	session, err := server.client.Session.New(ctx, opencode.SessionNewParams{
		Title:     opencode.F(fmt.Sprintf("%s - %s", run.CorrelationID, stageDef.Name)),
		Directory: opencode.F(run.Dir),
	})
	if err != nil {
		return fmt.Errorf("failed to create session: %w", err)
	}
	sessionID := session.ID
	log.Printf("[%s] Stage %d/%d: %s — session %s", run.CorrelationID[:12], stageIndex+1, len(run.Pipeline.Stages), stageDef.Name, sessionID)

	// Create stage record
	stage := &db.Stage{
		CorrelationID:     run.CorrelationID,
		PipelineID:        run.PipelineID,
		StageIndex:        stageIndex,
		StageName:         stageDef.Name,
		AgentID:           stageDef.AgentID,
		OpenCodeSessionID: sessionID,
		Status:            "running",
		StartedAt:         &stageStartTime,
	}
	if err := o.repo.CreateStage(ctx, stage); err != nil {
		return fmt.Errorf("failed to create stage record: %w", err)
	}

	// Emit stage_start
	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID: run.CorrelationID, StageID: stage.ID,
		StageIndex: stageIndex, AgentID: stageDef.AgentID,
		EventType: "stage_start", StageName: stageDef.Name,
		TotalStages: len(run.Pipeline.Stages),
		SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
	})

	prompt := o.buildPrompt(ctx, run, stageIndex)

	// Start SSE event stream to capture real-time output
	streamCtx, streamCancel := context.WithCancel(ctx)
	idleCh := make(chan struct{}, 1)
	errCh := make(chan error, 1)
	promptDoneCh := make(chan error, 1)

	// SSE event listener goroutine
	go func() {
		defer streamCancel()
		eventStream := server.client.Event.ListStreaming(streamCtx, opencode.EventListParams{
			Directory: opencode.F(run.Dir),
		})
		for eventStream.Next() {
			evt := eventStream.Current()

			switch evt.Type {
			case opencode.EventListResponseTypeMessagePartUpdated:
				union := evt.AsUnion()
				if partEvt, ok := union.(opencode.EventListResponseEventMessagePartUpdated); ok {
					delta := partEvt.Properties.Delta
					if delta != "" {
						for _, line := range strings.Split(delta, "\n") {
							if line == "" {
								continue
							}
							o.emitEvent(run.CorrelationID, db.Event{
								CorrelationID: run.CorrelationID, StageID: stage.ID,
								StageIndex: stageIndex, AgentID: stageDef.AgentID,
								EventType: "output", Source: "stdout",
								Line: line, ANSIStripped: stripANSI(line),
								SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
							})
						}
					}
				}

			case opencode.EventListResponseTypeSessionIdle:
				log.Printf("[%s] session.idle received for stage %s", run.CorrelationID[:12], stageDef.Name)
				select {
				case idleCh <- struct{}{}:
				default:
				}

			case opencode.EventListResponseTypeSessionError:
				union := evt.AsUnion()
				if errEvt, ok := union.(opencode.EventListResponseEventSessionError); ok {
					errMsg := fmt.Sprintf("%+v", errEvt.Properties)
					log.Printf("[%s] session.error: %s", run.CorrelationID[:12], errMsg)
					select {
					case errCh <- fmt.Errorf("opencode session error: %s", errMsg):
					default:
					}
				}

			default:
				// Log all other event types for debugging
				log.Printf("[%s] SSE event: %s", run.CorrelationID[:12], evt.Type)
			}
		}
		if err := eventStream.Err(); err != nil {
			log.Printf("[%s] SSE stream error: %v", run.CorrelationID[:12], err)
		}
	}()

	// Send the prompt in a separate goroutine (it blocks until agent finishes)
	go func() {
		promptParts := []opencode.SessionPromptParamsPartUnion{
			opencode.SessionPromptParamsPart{
				Type: opencode.F(opencode.SessionPromptParamsPartsTypeText),
				Text: opencode.F(prompt),
			},
		}
		_, err := server.client.Session.Prompt(ctx, sessionID, opencode.SessionPromptParams{
			Parts:     opencode.F(promptParts),
			Directory: opencode.F(run.Dir),
		})
		promptDoneCh <- err
	}()

	// Wait for either: session idle, prompt done, error, or cancel
	var stageErr error
	select {
	case <-idleCh:
		log.Printf("[%s] Stage %s completed via session.idle", run.CorrelationID[:12], stageDef.Name)

	case err := <-promptDoneCh:
		if err != nil {
			log.Printf("[%s] Prompt returned error: %v", run.CorrelationID[:12], err)
			stageErr = err
		} else {
			log.Printf("[%s] Stage %s completed via prompt return", run.CorrelationID[:12], stageDef.Name)
		}

	case err := <-errCh:
		log.Printf("[%s] Stage %s error: %v", run.CorrelationID[:12], stageDef.Name, err)
		stageErr = err

	case <-ctx.Done():
		stageErr = fmt.Errorf("stage cancelled")
	}

	streamCancel()

	stageEndTime := time.Now()
	durationMs := stageEndTime.Sub(stageStartTime).Milliseconds()

	if stageErr != nil {
		o.repo.UpdateStage(ctx, stage.ID, bson.M{
			"status": "error", "completedAt": stageEndTime,
			"durationMs": durationMs, "errorMessage": stageErr.Error(),
		})
		o.emitEvent(run.CorrelationID, db.Event{
			CorrelationID: run.CorrelationID, StageID: stage.ID,
			StageIndex: stageIndex, AgentID: stageDef.AgentID,
			EventType: "stage_done", StageName: stageDef.Name, DurationMs: &durationMs,
			SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
			Message: fmt.Sprintf("Stage failed: %s", stageErr.Error()),
		})
		return stageErr
	}

	// Git commit
	o.gitCommit(run.Dir, stageDef.Name, stageDef.AgentID)

	o.repo.UpdateStage(ctx, stage.ID, bson.M{
		"status": "completed", "completedAt": stageEndTime, "durationMs": durationMs,
	})
	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID: run.CorrelationID, StageID: stage.ID,
		StageIndex: stageIndex, AgentID: stageDef.AgentID,
		EventType: "stage_done", StageName: stageDef.Name, DurationMs: &durationMs,
		SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
	})

	return nil
}

// Role prompts for each stage — no pipeline/ subfolder references
var stageRolePrompts = map[string]string{
	"requirements": `You are a Requirements Analyst. Gather and document detailed requirements from the user's request. Create a clear requirements document covering functional, non-functional requirements and constraints.`,

	"architect": `You are a System Architect. Design the system architecture based on the requirements. Define the tech stack, folder structure, data models, and API contracts. Create necessary documentation files.`,

	"coding": `You are a Senior Developer. Implement the solution based on the architecture and requirements. Write clean, production-quality code. Create all necessary files, modules, and configurations.`,

	"debugger": `You are a Debugger. Investigate the reported bug, find the root cause through code analysis, and implement the fix.`,

	"testing": `You are a QA Engineer. Write comprehensive tests (unit, integration, e2e as appropriate). Ensure good test coverage. Run tests and fix any failures.`,

	"security": `You are a Security Engineer. Perform a security audit following OWASP guidelines. Identify and fix vulnerabilities in the codebase.`,

	"code-review": `You are a Code Reviewer. Review all code changes for quality, correctness, and best practices. Check for potential bugs, performance issues, and maintainability. Suggest and apply improvements.`,

	"docs": `You are a Technical Writer. Write clear documentation including README, API docs, and usage guides.`,

	"github": `You are a Git Operations specialist. Ensure all changes are properly organized. Create a clear summary of all changes made.`,
}

func (o *Orchestrator) buildPrompt(ctx context.Context, run *PipelineRun, currentStageIndex int) string {
	corr, err := o.repo.GetCorrelation(ctx, run.CorrelationID)
	if err != nil {
		return ""
	}

	stageDef := run.Pipeline.Stages[currentStageIndex]
	var sb strings.Builder

	if rolePrompt, ok := stageRolePrompts[stageDef.AgentID]; ok {
		sb.WriteString(rolePrompt)
		sb.WriteString("\n\n")
	}

	sb.WriteString(fmt.Sprintf("## User Request\n%s\n\n", corr.OriginalQuery))

	if currentStageIndex > 0 {
		sb.WriteString("## Context from Previous Pipeline Stages\n\n")
		stages, _ := o.repo.GetStagesByCorrelation(ctx, run.CorrelationID)
		for _, prevStage := range stages {
			if prevStage.StageIndex >= currentStageIndex {
				break
			}
			sb.WriteString(fmt.Sprintf("Stage '%s' (%s) completed successfully.\n", prevStage.StageName, prevStage.AgentID))
		}
		sb.WriteString("\nPlease review the existing code in the project directory and continue from where the previous stages left off.\n")
	}

	return sb.String()
}

func (o *Orchestrator) ensureGitRepo(dir string) {
	check := exec.Command("git", "rev-parse", "--git-dir")
	check.Dir = dir
	if err := check.Run(); err != nil {
		initCmd := exec.Command("git", "init")
		initCmd.Dir = dir
		if err := initCmd.Run(); err != nil {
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

func getFreePort() (int, error) {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return 0, err
	}
	port := l.Addr().(*net.TCPAddr).Port
	l.Close()
	return port, nil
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
