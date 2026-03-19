package orchestrator

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/exec"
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

// opencode run --format json event types
type openCodeEvent struct {
	Type      string          `json:"type"`       // step_start, text, tool_use, step_finish
	Timestamp int64           `json:"timestamp"`
	SessionID string          `json:"sessionID"`
	Part      json.RawMessage `json:"part"`
}

type textPart struct {
	Text string `json:"text"`
}

type toolUsePart struct {
	Tool  string `json:"tool"`
	State struct {
		Status string `json:"status"`
		Input  struct {
			Command     string `json:"command,omitempty"`
			Description string `json:"description,omitempty"`
			FilePath    string `json:"filePath,omitempty"`
		} `json:"input"`
		Title string `json:"title,omitempty"`
	} `json:"state"`
}

type stepFinishPart struct {
	Reason string `json:"reason"`
	Cost   float64 `json:"cost"`
	Tokens struct {
		Total     int `json:"total"`
		Input     int `json:"input"`
		Output    int `json:"output"`
		Reasoning int `json:"reasoning"`
	} `json:"tokens"`
}

func (o *Orchestrator) RunPipeline(ctx context.Context, run *PipelineRun) {
	o.activePipelines.Store(run.CorrelationID, run)
	defer o.activePipelines.Delete(run.CorrelationID)

	os.MkdirAll(run.Dir, 0755)
	o.ensureGitRepo(run.Dir)

	var seqCounter int64

	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID: run.CorrelationID, EventType: "pipeline_start",
		SequenceNumber: atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
		Message:     fmt.Sprintf("Pipeline %s started with %d stages", run.Pipeline.ID, len(run.Pipeline.Stages)),
		TotalStages: len(run.Pipeline.Stages),
	})

	startTime := time.Now()

	for i := run.CurrentStage; i < len(run.Pipeline.Stages); i++ {
		if ctx.Err() != nil || run.PauseFlag.Load() {
			// If paused, save state so we can resume later
			bgCtx := context.Background()
			run.Status = "paused"
			o.repo.UpdatePipeline(bgCtx, run.CorrelationID, bson.M{
				"status": "paused", "currentStageIndex": i, "pausedAt": time.Now(),
			})
			o.repo.UpdateCorrelationStatus(bgCtx, run.CorrelationID, "paused")
			pausedAfter := i - 1
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, EventType: "pipeline_paused",
				SequenceNumber:   atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
				PausedAfterStage: &pausedAfter, Message: "Pipeline paused.",
			})
			return
		}

		stageDef := run.Pipeline.Stages[i]
		o.semPool.Acquire(run.Tier)
		err := o.runStage(ctx, run, i, stageDef, &seqCounter)
		o.semPool.Release(run.Tier)

		if err != nil {
			// If error was caused by pause, treat as pause not error
			if run.PauseFlag.Load() {
				bgCtx := context.Background()
				run.Status = "paused"
				o.repo.UpdatePipeline(bgCtx, run.CorrelationID, bson.M{
					"status": "paused", "currentStageIndex": i, "pausedAt": time.Now(),
				})
				o.repo.UpdateCorrelationStatus(bgCtx, run.CorrelationID, "paused")
				o.emitEvent(run.CorrelationID, db.Event{
					CorrelationID: run.CorrelationID, EventType: "pipeline_paused",
					SequenceNumber: atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
					Message: "Pipeline paused mid-stage.",
				})
				return
			}
			run.Status = "error"
			o.repo.UpdatePipeline(context.Background(), run.CorrelationID, bson.M{
				"status": "error", "errorMessage": err.Error(), "errorAt": time.Now(),
			})
			o.repo.UpdateCorrelationStatus(context.Background(), run.CorrelationID, "error")
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, EventType: "pipeline_error",
				SequenceNumber: atomic.AddInt64(&seqCounter, 1), Timestamp: time.Now(),
				Message: err.Error(),
			})
			return
		}

		o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{"currentStageIndex": i + 1})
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

func (o *Orchestrator) runStage(ctx context.Context, run *PipelineRun, stageIndex int, stageDef pipelines.StageDef, seqCounter *int64) error {
	stageStart := time.Now()
	log.Printf("[%s] Stage %d/%d: %s starting", run.CorrelationID[:12], stageIndex+1, len(run.Pipeline.Stages), stageDef.Name)

	// DB record
	stage := &db.Stage{
		CorrelationID: run.CorrelationID, PipelineID: run.PipelineID,
		StageIndex: stageIndex, StageName: stageDef.Name, AgentID: stageDef.AgentID,
		OpenCodeSessionID: fmt.Sprintf("%s-stage-%d", run.CorrelationID, stageIndex),
		Status: "running", StartedAt: &stageStart,
	}
	o.repo.CreateStage(ctx, stage)

	// Emit stage_start
	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID: run.CorrelationID, StageID: stage.ID,
		StageIndex: stageIndex, AgentID: stageDef.AgentID,
		EventType: "stage_start", StageName: stageDef.Name,
		TotalStages:    len(run.Pipeline.Stages),
		SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
	})

	prompt := o.buildPrompt(ctx, run, stageIndex)

	// Run opencode with --format json for real-time structured streaming
	cmd := exec.CommandContext(ctx, "opencode", "run", "--format", "json", prompt)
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

	// Stream stderr in background (for errors/warnings)
	go func() {
		scanner := bufio.NewScanner(stderr)
		scanner.Buffer(make([]byte, 1024*1024), 1024*1024)
		for scanner.Scan() {
			line := scanner.Text()
			if strings.TrimSpace(line) == "" {
				continue
			}
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, StageID: stage.ID,
				StageIndex: stageIndex, AgentID: stageDef.AgentID,
				EventType: "output", Source: "stderr",
				Line: line, ANSIStripped: stripANSI(line),
				SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
			})
		}
	}()

	// Parse JSON events from stdout in real-time
	scanner := bufio.NewScanner(stdout)
	scanner.Buffer(make([]byte, 4*1024*1024), 4*1024*1024) // 4MB buffer for large tool outputs

	for scanner.Scan() {
		line := scanner.Text()
		if strings.TrimSpace(line) == "" {
			continue
		}

		var evt openCodeEvent
		if err := json.Unmarshal([]byte(line), &evt); err != nil {
			// Not JSON — emit as raw output
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, StageID: stage.ID,
				StageIndex: stageIndex, AgentID: stageDef.AgentID,
				EventType: "output", Source: "stdout",
				Line: line, ANSIStripped: stripANSI(line),
				SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
			})
			continue
		}

		switch evt.Type {
		case "text":
			var part textPart
			json.Unmarshal(evt.Part, &part)
			if part.Text != "" {
				for _, textLine := range strings.Split(part.Text, "\n") {
					o.emitEvent(run.CorrelationID, db.Event{
						CorrelationID: run.CorrelationID, StageID: stage.ID,
						StageIndex: stageIndex, AgentID: stageDef.AgentID,
						EventType: "output", Source: "stdout",
						Line: textLine, ANSIStripped: stripANSI(textLine),
						SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
					})
				}
			}

		case "tool_use":
			var part toolUsePart
			json.Unmarshal(evt.Part, &part)
			toolInfo := fmt.Sprintf("🔧 %s", part.Tool)
			if part.State.Title != "" {
				toolInfo = fmt.Sprintf("🔧 %s: %s", part.Tool, part.State.Title)
			} else if part.State.Input.Description != "" {
				toolInfo = fmt.Sprintf("🔧 %s: %s", part.Tool, part.State.Input.Description)
			} else if part.State.Input.FilePath != "" {
				toolInfo = fmt.Sprintf("🔧 %s: %s", part.Tool, part.State.Input.FilePath)
			} else if part.State.Input.Command != "" {
				cmdPreview := part.State.Input.Command
				if len(cmdPreview) > 80 {
					cmdPreview = cmdPreview[:80] + "..."
				}
				toolInfo = fmt.Sprintf("🔧 %s: %s", part.Tool, cmdPreview)
			}

			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, StageID: stage.ID,
				StageIndex: stageIndex, AgentID: stageDef.AgentID,
				EventType: "output", Source: "tool",
				Line: toolInfo, ANSIStripped: toolInfo,
				SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
			})

		case "step_start":
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, StageID: stage.ID,
				StageIndex: stageIndex, AgentID: stageDef.AgentID,
				EventType: "output", Source: "system",
				Line: "── Agent thinking ──", ANSIStripped: "── Agent thinking ──",
				SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
			})

		case "step_finish":
			var part stepFinishPart
			json.Unmarshal(evt.Part, &part)
			info := fmt.Sprintf("── Step done (%s) | tokens: %d ──", part.Reason, part.Tokens.Total)
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, StageID: stage.ID,
				StageIndex: stageIndex, AgentID: stageDef.AgentID,
				EventType: "output", Source: "system",
				Line: info, ANSIStripped: info,
				SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
			})
		}
	}

	// Wait for process to finish
	err = cmd.Wait()

	stageEnd := time.Now()
	durationMs := stageEnd.Sub(stageStart).Milliseconds()

	if err != nil {
		o.repo.UpdateStage(ctx, stage.ID, bson.M{
			"status": "error", "completedAt": stageEnd, "durationMs": durationMs, "errorMessage": err.Error(),
		})
		o.emitEvent(run.CorrelationID, db.Event{
			CorrelationID: run.CorrelationID, StageID: stage.ID,
			StageIndex: stageIndex, AgentID: stageDef.AgentID,
			EventType: "stage_done", StageName: stageDef.Name, DurationMs: &durationMs,
			SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
			Message: "Stage error: " + err.Error(),
		})
		return fmt.Errorf("stage %s failed: %w", stageDef.Name, err)
	}

	o.gitCommit(run.Dir, stageDef.Name, stageDef.AgentID)

	o.repo.UpdateStage(ctx, stage.ID, bson.M{
		"status": "completed", "completedAt": stageEnd, "durationMs": durationMs,
	})
	o.emitEvent(run.CorrelationID, db.Event{
		CorrelationID: run.CorrelationID, StageID: stage.ID,
		StageIndex: stageIndex, AgentID: stageDef.AgentID,
		EventType: "stage_done", StageName: stageDef.Name, DurationMs: &durationMs,
		SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
	})
	log.Printf("[%s] Stage %s completed in %s", run.CorrelationID[:12], stageDef.Name, time.Duration(durationMs)*time.Millisecond)

	return nil
}

var stageRolePrompts = map[string]string{
	"requirements": `You are a Requirements Analyst.
TASK: Analyze the user request and output a clear requirements document as text.
OUTPUT: Print your requirements document to the conversation. Cover functional requirements, non-functional requirements, and constraints.
IMPORTANT: Do NOT create any files. Do NOT write any code. Only analyze and output text.`,

	"architect": `You are a System Architect.
TASK: Design the system architecture for the user's request and output the design as text.
OUTPUT: Print your architecture document covering: tech stack choices, folder structure, data models, API contracts, and key design decisions.
IMPORTANT: Do NOT create any files. Do NOT write any code. Do NOT implement anything. Only design and output your architecture plan as text. The next stage (coding) will handle all implementation.`,

	"coding": `You are a Senior Developer.
TASK: Implement the complete solution from scratch based on the user's request and any architecture from previous stages.
OUTPUT: Create all necessary files with clean, production-quality code. Use the write tool to create every file needed.
IMPORTANT: You MUST create all files. Do NOT assume anything is already built. Implement everything completely.`,

	"debugger": `You are a Debugger.
TASK: Investigate the reported bug, find the root cause through code analysis, and implement the fix.
OUTPUT: Read the relevant code, identify the issue, and use edit/write tools to fix it.`,

	"testing": `You are a QA Engineer.
TASK: Write comprehensive tests for the existing code in this project.
OUTPUT: Create test files with good coverage. Run the tests and fix any failures.
IMPORTANT: Read the existing code first, then write tests for it.`,

	"security": `You are a Security Engineer.
TASK: Perform a security audit of the existing code following OWASP guidelines.
OUTPUT: Identify vulnerabilities and fix them using edit tools. Print a summary of findings.`,

	"code-review": `You are a Code Reviewer.
TASK: Review all code in this project for quality, correctness, and best practices.
OUTPUT: Print your review findings. If you find issues, fix them using edit tools.`,

	"docs": `You are a Technical Writer.
TASK: Write documentation for this project.
OUTPUT: Create a README.md and any other relevant docs using write tools.`,

	"github": `You are a Git Ops specialist.
TASK: Review all changes in this project and create a summary.
OUTPUT: Print a summary of what was built/changed across all pipeline stages.
IMPORTANT: Do NOT run git commands. Just summarize the work done.`,
}

func (o *Orchestrator) buildPrompt(ctx context.Context, run *PipelineRun, currentStageIndex int) string {
	corr, err := o.repo.GetCorrelation(ctx, run.CorrelationID)
	if err != nil {
		return ""
	}
	stageDef := run.Pipeline.Stages[currentStageIndex]
	var sb strings.Builder

	if role, ok := stageRolePrompts[stageDef.AgentID]; ok {
		sb.WriteString(role)
		sb.WriteString("\n\n")
	}
	sb.WriteString(fmt.Sprintf("## User Request\n%s\n\n", corr.OriginalQuery))

	if currentStageIndex > 0 {
		sb.WriteString("## Previous Stages Completed\n")
		stages, _ := o.repo.GetStagesByCorrelation(ctx, run.CorrelationID)
		for _, prev := range stages {
			if prev.StageIndex >= currentStageIndex {
				break
			}
			sb.WriteString(fmt.Sprintf("- %s (%s): completed\n", prev.StageName, prev.AgentID))
		}
		sb.WriteString("\nReview existing code and continue from where previous stages left off.\n")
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
		}
	}
}

func (o *Orchestrator) gitCommit(dir, stageName, agentID string) {
	o.ensureGitRepo(dir)
	cmd := exec.Command("git", "add", "-A")
	cmd.Dir = dir
	if err := cmd.Run(); err != nil {
		return
	}
	cmd = exec.Command("git", "commit", "-m", fmt.Sprintf("opencode: %s via %s", stageName, agentID), "--allow-empty")
	cmd.Dir = dir
	cmd.Run()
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
