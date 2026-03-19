package orchestrator

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net"
	"os"
	"os/exec"
	"path/filepath"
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

// openCodeServer holds a running opencode serve process
type openCodeServer struct {
	cmd    *exec.Cmd
	port   int
	client *opencode.Client
}

func (o *Orchestrator) RunPipeline(ctx context.Context, run *PipelineRun) {
	o.activePipelines.Store(run.CorrelationID, run)
	defer o.activePipelines.Delete(run.CorrelationID)

	// Ensure project dir exists and is a git repo
	os.MkdirAll(run.Dir, 0755)
	o.ensureGitRepo(run.Dir)

	var seqCounter int64

	// Start opencode server for this pipeline
	server, err := o.startOpenCodeServer(ctx, run.Dir)
	if err != nil {
		log.Printf("ERROR: failed to start opencode server: %v", err)
		o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{
			"status":       "error",
			"errorMessage": fmt.Sprintf("Failed to start opencode server: %v", err),
			"errorAt":      time.Now(),
		})
		o.repo.UpdateCorrelationStatus(ctx, run.CorrelationID, "error")
		o.emitEvent(run.CorrelationID, db.Event{
			CorrelationID:  run.CorrelationID,
			EventType:      "pipeline_error",
			SequenceNumber: atomic.AddInt64(&seqCounter, 1),
			Timestamp:      time.Now(),
			Message:        fmt.Sprintf("Failed to start opencode server: %v", err),
		})
		return
	}
	defer o.stopOpenCodeServer(server)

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

		// Run the stage via SDK
		err := o.runStage(ctx, run, server, i, stageDef, &seqCounter)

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

func (o *Orchestrator) startOpenCodeServer(ctx context.Context, dir string) (*openCodeServer, error) {
	// Find a free port
	port, err := getFreePort()
	if err != nil {
		return nil, fmt.Errorf("failed to find free port: %w", err)
	}

	// Start opencode serve — uses working directory, no positional arg
	cmd := exec.CommandContext(ctx, "opencode", "serve",
		"--port", fmt.Sprintf("%d", port),
	)
	cmd.Dir = dir // opencode serve uses cwd as the project directory
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	if err := cmd.Start(); err != nil {
		return nil, fmt.Errorf("failed to start opencode serve: %w", err)
	}

	baseURL := fmt.Sprintf("http://127.0.0.1:%d", port)

	// Wait for server to be ready — poll with simple HTTP GET
	// The first request takes ~7-8s because opencode lazy-loads the project
	client := opencode.NewClient(
		option.WithBaseURL(baseURL),
	)

	ready := false
	for i := 0; i < 60; i++ {
		time.Sleep(1 * time.Second)

		// Simple TCP check first, then SDK call
		conn, err := net.DialTimeout("tcp", fmt.Sprintf("127.0.0.1:%d", port), 500*time.Millisecond)
		if err != nil {
			if i < 5 {
				// First few seconds: server still booting, don't log yet
				continue
			}
			log.Printf("Waiting for opencode server on port %d... (%d/60)", port, i+1)
			continue
		}
		conn.Close()

		// TCP is up, now verify SDK works
		_, err = client.Session.List(ctx, opencode.SessionListParams{
			Directory: opencode.F(dir),
		})
		if err == nil {
			ready = true
			break
		}
		log.Printf("opencode server TCP up, waiting for API on port %d... (%d/60)", port, i+1)
	}

	if !ready {
		cmd.Process.Kill()
		return nil, fmt.Errorf("opencode server failed to start on port %d after 60s", port)
	}

	log.Printf("opencode server ready on port %d for dir %s", port, dir)

	return &openCodeServer{
		cmd:    cmd,
		port:   port,
		client: client,
	}, nil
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

	// Create a new session for this stage
	session, err := server.client.Session.New(ctx, opencode.SessionNewParams{
		Title:     opencode.F(fmt.Sprintf("%s - %s", run.CorrelationID, stageDef.Name)),
		Directory: opencode.F(run.Dir),
	})
	if err != nil {
		return fmt.Errorf("failed to create session: %w", err)
	}

	sessionID := session.ID

	// Create stage record in MongoDB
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

	// Start SSE event stream BEFORE sending prompt
	streamCtx, streamCancel := context.WithCancel(ctx)
	defer streamCancel()

	eventStream := server.client.Event.ListStreaming(streamCtx, opencode.EventListParams{
		Directory: opencode.F(run.Dir),
	})

	// Track when session becomes idle (agent is done)
	idleCh := make(chan struct{}, 1)
	errCh := make(chan error, 1)

	// Process events in background
	go func() {
		for eventStream.Next() {
			evt := eventStream.Current()

			switch evt.Type {
			case opencode.EventListResponseTypeMessagePartUpdated:
				// Streaming text output from the agent
				union := evt.AsUnion()
				if partEvt, ok := union.(opencode.EventListResponseEventMessagePartUpdated); ok {
					delta := partEvt.Properties.Delta
					if delta != "" {
						// Split by newlines and emit each line
						lines := strings.Split(delta, "\n")
						for _, line := range lines {
							if line == "" {
								continue
							}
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
					}

					// Also emit tool use info from parts
					partJSON, _ := json.Marshal(partEvt.Properties.Part)
					partStr := string(partJSON)
					if strings.Contains(partStr, `"type":"tool-invocation"`) || strings.Contains(partStr, `"type":"tool-result"`) {
						o.emitEvent(run.CorrelationID, db.Event{
							CorrelationID:  run.CorrelationID,
							StageID:        stage.ID,
							StageIndex:     stageIndex,
							AgentID:        stageDef.AgentID,
							EventType:      "output",
							Source:         "system",
							Line:           partStr,
							ANSIStripped:   partStr,
							SequenceNumber: atomic.AddInt64(seqCounter, 1),
							Timestamp:      time.Now(),
						})
					}
				}

			case opencode.EventListResponseTypeSessionIdle:
				// Agent finished working
				select {
				case idleCh <- struct{}{}:
				default:
				}

			case opencode.EventListResponseTypeSessionError:
				union := evt.AsUnion()
				if errEvt, ok := union.(opencode.EventListResponseEventSessionError); ok {
					errMsg := fmt.Sprintf("%+v", errEvt.Properties)
					select {
					case errCh <- fmt.Errorf("opencode session error: %s", errMsg):
					default:
					}
				}

			case opencode.EventListResponseTypeMessageUpdated:
				// Full message updated — can contain tool calls etc
				// Just log for visibility
				o.emitEvent(run.CorrelationID, db.Event{
					CorrelationID:  run.CorrelationID,
					StageID:        stage.ID,
					StageIndex:     stageIndex,
					AgentID:        stageDef.AgentID,
					EventType:      "output",
					Source:         "system",
					Line:           fmt.Sprintf("[message updated: %s]", evt.Type),
					ANSIStripped:   fmt.Sprintf("[message updated: %s]", evt.Type),
					SequenceNumber: atomic.AddInt64(seqCounter, 1),
					Timestamp:      time.Now(),
				})
			}
		}

		if err := eventStream.Err(); err != nil {
			// Stream ended — could be context cancel or error
			select {
			case errCh <- fmt.Errorf("event stream error: %w", err):
			default:
			}
		}
	}()

	// Send the prompt to the session (this triggers the agent)
	promptParts := []opencode.SessionPromptParamsPartUnion{
		opencode.SessionPromptParamsPart{
			Type: opencode.F(opencode.SessionPromptParamsPartsTypeText),
			Text: opencode.F(prompt),
		},
	}

	promptParams := opencode.SessionPromptParams{
		Parts:     opencode.F(promptParts),
		Directory: opencode.F(run.Dir),
	}
	// We use the default "build" agent (which has full permissions)
	// and bake the stage role into the prompt itself

	_, err = server.client.Session.Prompt(ctx, sessionID, promptParams)
	if err != nil {
		streamCancel()
		return fmt.Errorf("failed to send prompt: %w", err)
	}

	// Wait for session to become idle (agent done) or error
	select {
	case <-idleCh:
		// Agent finished successfully
		log.Printf("Stage %s completed (session %s)", stageDef.Name, sessionID)

	case err := <-errCh:
		streamCancel()
		stageEndTime := time.Now()
		durationMs := stageEndTime.Sub(stageStartTime).Milliseconds()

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
		return err

	case <-ctx.Done():
		streamCancel()
		return fmt.Errorf("stage cancelled")
	}

	streamCancel()

	stageEndTime := time.Now()
	durationMs := stageEndTime.Sub(stageStartTime).Milliseconds()

	// Git commit any changes the agent made
	o.gitCommit(run.Dir, stageDef.Name, stageDef.AgentID)

	// Update stage as completed
	o.repo.UpdateStage(ctx, stage.ID, bson.M{
		"status":      "completed",
		"completedAt": stageEndTime,
		"durationMs":  durationMs,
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
	})

	return nil
}

// stageRolePrompts maps our stage agent IDs to role-specific instructions
var stageRolePrompts = map[string]string{
	"requirements": `You are a Requirements Analyst. Your job is to:
- Gather and document detailed requirements from the user's request
- Create a clear requirements document covering functional requirements, non-functional requirements, and constraints
- Write the output to pipeline/requirements.md`,

	"architect": `You are a System Architect. Your job is to:
- Design the system architecture based on the requirements
- Create architecture decision records (ADRs)
- Define the tech stack, folder structure, data models, and API contracts
- Write the output to pipeline/architecture.md`,

	"coding": `You are a Senior Developer. Your job is to:
- Implement the solution based on the architecture and requirements
- Write clean, production-quality code
- Create all necessary files, modules, and configurations
- Follow best practices for the chosen tech stack`,

	"debugger": `You are a Debugger and Root Cause Analyst. Your job is to:
- Investigate the reported bug or issue
- Find the root cause through code analysis
- Implement the fix
- Write a fix report to pipeline/fix-report.md`,

	"testing": `You are a QA Engineer. Your job is to:
- Write comprehensive tests (unit, integration, e2e as appropriate)
- Ensure good test coverage for the implemented code
- Run tests and fix any failures
- Write a test report to pipeline/test-report.md`,

	"security": `You are a Security Engineer. Your job is to:
- Perform a security audit following OWASP guidelines
- Identify vulnerabilities in the codebase
- Fix security issues found
- Write a security audit report to pipeline/security-audit.md`,

	"code-review": `You are a Code Reviewer. Your job is to:
- Review all code changes for quality, correctness, and best practices
- Check for potential bugs, performance issues, and maintainability
- Suggest improvements
- Write a review report to pipeline/review-report.md`,

	"docs": `You are a Technical Writer. Your job is to:
- Write clear documentation including README, API docs, and usage guides
- Document the architecture and key decisions
- Write the output to pipeline/documentation.md`,

	"github": `You are a Git Operations specialist. Your job is to:
- Ensure all changes are properly committed
- Create a clear summary of all changes made across the pipeline
- Write a summary to pipeline/github-report.md`,
}

func (o *Orchestrator) buildPrompt(ctx context.Context, run *PipelineRun, currentStageIndex int) string {
	corr, err := o.repo.GetCorrelation(ctx, run.CorrelationID)
	if err != nil {
		return ""
	}

	stageDef := run.Pipeline.Stages[currentStageIndex]

	var sb strings.Builder

	// Add role-specific instructions
	if rolePrompt, ok := stageRolePrompts[stageDef.AgentID]; ok {
		sb.WriteString(rolePrompt)
		sb.WriteString("\n\n")
	}

	sb.WriteString(fmt.Sprintf("## User Request\n%s\n\n", corr.OriginalQuery))

	// Append previous stage context
	if currentStageIndex > 0 {
		sb.WriteString("## Previous Pipeline Stages\n\n")
		stages, _ := o.repo.GetStagesByCorrelation(ctx, run.CorrelationID)
		for _, prevStage := range stages {
			if prevStage.StageIndex >= currentStageIndex {
				break
			}
			sb.WriteString(fmt.Sprintf("### Stage: %s (%s) — %s\n", prevStage.StageName, prevStage.AgentID, prevStage.Status))

			// Read output files from disk
			for _, tmplStage := range run.Pipeline.Stages {
				if tmplStage.AgentID == prevStage.AgentID {
					outputPath := filepath.Join(run.Dir, "pipeline", tmplStage.OutputFile)
					if data, err := os.ReadFile(outputPath); err == nil {
						sb.WriteString(string(data))
						sb.WriteString("\n\n")
					}
					break
				}
			}
		}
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
