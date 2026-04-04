package orchestrator

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"opencode-sdlc/db"
	"opencode-sdlc/pipelines"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type PipelineRun struct {
	CorrelationID     string
	CustomerID        string
	Tier              string
	Pipeline          *pipelines.Template
	Dir               string
	CurrentStage      int
	Status            string
	PauseFlag         atomic.Bool
	CancelFunc        context.CancelFunc
	PipelineID        primitive.ObjectID
	ContextNotes      []string // user-injected context, persisted and carried across stages
	IsExistingProject bool
	contextMu         sync.Mutex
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
	// CompareAndDelete ensures a resumed pipeline's entry is not deleted by the old goroutine's defer
	defer o.activePipelines.CompareAndDelete(run.CorrelationID, run)

	os.MkdirAll(run.Dir, 0755)
	o.ensureGitRepo(run.Dir)
	o.checkoutFeatureBranch(run.Dir, run.CorrelationID)

	// On resume, continue from the last known sequence number so the frontend's
	// deduplication logic (event.sequenceNumber <= lastSeq) doesn't drop our events.
	seqCounter := o.repo.GetLastSequenceNumber(ctx, run.CorrelationID)

	isResume := run.CurrentStage > 0
	if isResume {
		o.emitEvent(run.CorrelationID, db.Event{
			CorrelationID:  run.CorrelationID,
			EventType:      "pipeline_resumed",
			SequenceNumber: atomic.AddInt64(&seqCounter, 1),
			Timestamp:      time.Now(),
			TotalStages:    len(run.Pipeline.Stages),
			Message:        fmt.Sprintf("Pipeline resumed from stage %d", run.CurrentStage),
		})
	} else {
		o.emitEvent(run.CorrelationID, db.Event{
			CorrelationID:  run.CorrelationID,
			EventType:      "pipeline_start",
			SequenceNumber: atomic.AddInt64(&seqCounter, 1),
			Timestamp:      time.Now(),
			Message:        fmt.Sprintf("Pipeline %s started with %d stages", run.Pipeline.ID, len(run.Pipeline.Stages)),
			TotalStages:    len(run.Pipeline.Stages),
		})
	}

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
	var stageCost float64
	var stageTotalTokens, stageInputTokens, stageOutputTokens int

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

	// Look up per-agent model from DB; pass as anthropic/<model> (OpenCode's expected format)
	args := []string{"run", "--format", "json"}
	if agentCfg, err := o.repo.GetAgent(ctx, stageDef.AgentID); err == nil && agentCfg.Model != "" {
		args = append(args, "--model", "anthropic/"+agentCfg.Model)
	}
	args = append(args, prompt)

	// Run opencode with --format json for real-time structured streaming
	cmd := exec.CommandContext(ctx, "opencode", args...)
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

	// Read stdout lines as fast as possible into a channel, completely decoupled
	// from event processing. This prevents pipe backpressure from blocking opencode.
	linesCh := make(chan string, 2000)
	var pipeWg sync.WaitGroup

	pipeWg.Add(1)
	go func() {
		defer pipeWg.Done()
		defer close(linesCh)
		scanner := bufio.NewScanner(stdout)
		scanner.Buffer(make([]byte, 4*1024*1024), 4*1024*1024)
		for scanner.Scan() {
			linesCh <- scanner.Text()
		}
	}()

	pipeWg.Add(1)
	go func() {
		defer pipeWg.Done()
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

	// Process JSON events from the channel — pipe reads never block on this
	for line := range linesCh {
		if strings.TrimSpace(line) == "" {
			continue
		}

		var evt openCodeEvent
		if err := json.Unmarshal([]byte(line), &evt); err != nil {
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
				o.emitEvent(run.CorrelationID, db.Event{
					CorrelationID: run.CorrelationID, StageID: stage.ID,
					StageIndex: stageIndex, AgentID: stageDef.AgentID,
					EventType: "output", Source: "stdout",
					Line: part.Text, ANSIStripped: stripANSI(part.Text),
					SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
				})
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
			stageCost += part.Cost
			stageTotalTokens += part.Tokens.Total
			stageInputTokens += part.Tokens.Input
			stageOutputTokens += part.Tokens.Output
			info := fmt.Sprintf("── Step done (%s) | tokens: %d | cost: $%.4f ──", part.Reason, part.Tokens.Total, part.Cost)
			o.emitEvent(run.CorrelationID, db.Event{
				CorrelationID: run.CorrelationID, StageID: stage.ID,
				StageIndex: stageIndex, AgentID: stageDef.AgentID,
				EventType: "output", Source: "system",
				Line: info, ANSIStripped: info,
				SequenceNumber: atomic.AddInt64(seqCounter, 1), Timestamp: time.Now(),
			})
		}
	}

	// Wait for both pipe readers to drain before calling cmd.Wait()
	pipeWg.Wait()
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

	go o.gitCommit(run.Dir, stageDef.AgentID)

	// Capture metadata from special stages
	if stageDef.AgentID == "task-breakdown" {
		o.captureLinearTasks(ctx, run)
	}
	if stageDef.AgentID == "deploy" {
		o.captureDeployInfo(ctx, run)
	}

	o.repo.UpdateStage(ctx, stage.ID, bson.M{
		"status": "completed", "completedAt": stageEnd, "durationMs": durationMs,
		"cost": stageCost, "totalTokens": stageTotalTokens,
		"inputTokens": stageInputTokens, "outputTokens": stageOutputTokens,
	})
	o.repo.IncrementPipelineCost(ctx, run.CorrelationID, stageCost, stageTotalTokens, stageInputTokens, stageOutputTokens)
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
OUTPUT: Print your requirements document covering functional, non-functional requirements, and constraints.
IMPORTANT: Do NOT create any files. Do NOT write any code. Only output text.`,

	"architect": `You are a System Architect.
TASK: Design the system architecture and output the design as text.
OUTPUT: Print your architecture document covering: tech stack, folder structure, data models, API contracts, key decisions.
IMPORTANT: Do NOT create any files. Do NOT write code. Only output your architecture plan. The coding stage will implement it.`,

	"task-breakdown": `You are a Task Planner and Project Manager.
TASK: Break the architecture/requirements into discrete implementation tasks and create Linear issues for each.

STEPS:
1. Read the architecture from previous stage output.
2. Break the work into 3-8 concrete implementation tasks (e.g., "Set up project structure", "Implement game logic", "Add styling and UI").
3. For EACH task, use the Linear MCP tool to create an issue with:
   - Clear title
   - Description with acceptance criteria
   - Time estimate in the description (e.g., "Estimated: 30 minutes")
4. After creating all issues, write a JSON file at .opencode/linear-tasks.json:
   {"tasks": [{"issueId": "ISSUE-123", "title": "Task title", "estimate": "30min"}, ...]}
5. Print a summary table of all created tasks.

IMPORTANT: You MUST write .opencode/linear-tasks.json — later stages depend on it. If Linear MCP is not available, still create the JSON file with placeholder IDs.`,

	"coding": `You are a Senior Developer.
TASK: Implement the complete solution from scratch.
OUTPUT: Create all necessary files with clean, production-quality code.

If .opencode/linear-tasks.json exists, implement tasks in the listed order. After completing each task's code, use the Linear MCP tool to update that issue's status to "Done" (if Linear is available).

IMPORTANT: You MUST create all files. Implement everything completely.`,

	"debugger": `You are a Debugger.
TASK: Investigate the reported bug, find root cause, and implement the fix.
OUTPUT: Read code, identify the issue, fix it. If Linear tasks exist, update the relevant issue.`,

	"testing": `You are a QA Engineer.
TASK: Write comprehensive tests for the existing code.
OUTPUT: Create test files with good coverage. Run tests and fix failures.
If .opencode/linear-tasks.json exists, update any testing-related Linear issues to "Done" when complete.`,

	"security": `You are a Security Engineer.
TASK: Perform OWASP security audit. Identify and fix vulnerabilities.
OUTPUT: Fix issues and print a summary of findings.`,

	"code-review": `You are a Code Reviewer.
TASK: Review all code for quality, correctness, best practices. Apply improvements.
OUTPUT: Print findings and fix issues. If Linear tasks exist, update review-related issues.`,

	"docs": `You are a Technical Writer.
TASK: Write documentation — README.md, API docs, usage guides.
OUTPUT: Create doc files using write tools.`,

	"deploy": `You are a DevOps Engineer specializing in Railway deployments.
TASK: Deploy this project to Railway and return the public URL.

STEPS:
1. Examine the project to understand what type of app it is (static HTML, Node.js, Python, Go, etc.).
2. If the project needs a Dockerfile or railway.json and doesn't have one, create it:
   - For static HTML/JS/CSS sites: create a Dockerfile that serves with nginx
   - For Node.js apps: ensure package.json has a "start" script
   - For other stacks: create appropriate config
3. Deploy using the Railway CLI (already authenticated — do NOT run railway login):
   a. Run: railway init   (link or create a project; use the folder name)
   b. Run: railway up     (deploy the current directory)
   c. Run: railway domain (assign a public domain)
   d. Run: railway status (confirm the deployment URL)
4. If Railway CLI fails, fall back to Railway MCP tools to create the project, service, and domain.
5. Write deployment info to .opencode/deploy-info.json:
   {"projectId": "...", "serviceId": "...", "url": "https://...", "status": "deployed"}
6. Print the public URL prominently.`,

	"github": `You are a Git and GitHub Operations specialist.
TASK: Create a GitHub repository, push all code, and open a pull request.

STEPS:
1. Use the GitHub MCP tool to create a NEW repository. Name it after the project folder. Make it public.
2. Run these git commands in the terminal:
   - git remote add origin <repo-clone-url> (use the URL from step 1)
   - git push -u origin HEAD
3. Use the GitHub MCP tool to create a Pull Request:
   - From the current branch to "main"
   - Title: a clear summary of what was built
   - Body: list all stages completed, key features, and any Linear issue references from .opencode/linear-tasks.json
4. Print the PR URL.

IMPORTANT: Complete ALL steps. If GitHub MCP is not available, print what commands would be needed.`,
}

// Meaningful commit messages per stage
var stageCommitMessages = map[string]string{
	"requirements":   "docs: add requirements analysis",
	"architect":      "docs: add system architecture design",
	"task-breakdown": "chore: add task breakdown and Linear issues",
	"coding":         "feat: implement solution",
	"debugger":       "fix: apply bug fix",
	"testing":        "test: add test suite",
	"security":       "security: apply security audit fixes",
	"code-review":    "refactor: apply code review improvements",
	"docs":           "docs: add project documentation",
	"github":         "chore: finalize for PR",
	"deploy":         "chore: add deployment config",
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
		if run.IsExistingProject {
			sb.WriteString("\nNOTE: This is an EXISTING project. Review the current codebase before making any changes. Build on top of what already exists — do NOT start from scratch.\n")
		}
		sb.WriteString("\n\n")
	}
	fmt.Fprintf(&sb, "## User Request\n%s\n\n", corr.OriginalQuery)

	if currentStageIndex > 0 {
		sb.WriteString("## Previous Stages Completed\n")
		stages, _ := o.repo.GetStagesByCorrelation(ctx, run.CorrelationID)
		for _, prev := range stages {
			if prev.StageIndex >= currentStageIndex {
				break
			}
			fmt.Fprintf(&sb, "- %s (%s): completed\n", prev.StageName, prev.AgentID)
		}
		sb.WriteString("\nReview existing code and continue from where previous stages left off.\n\n")
	}

	// Inject user-provided context notes
	run.contextMu.Lock()
	notes := make([]string, len(run.ContextNotes))
	copy(notes, run.ContextNotes)
	run.contextMu.Unlock()
	if len(notes) > 0 {
		sb.WriteString("## Additional Context (from user)\n")
		for i, note := range notes {
			fmt.Fprintf(&sb, "%d. %s\n", i+1, note)
		}
		sb.WriteString("\n")
	}

	// Inject Linear tasks context if available
	linearTasksPath := filepath.Join(run.Dir, ".opencode", "linear-tasks.json")
	if data, err := os.ReadFile(linearTasksPath); err == nil {
		sb.WriteString("## Linear Tasks\n")
		sb.WriteString("These Linear issues were created for this project. Reference and update them as you work.\n```json\n")
		sb.WriteString(string(data))
		sb.WriteString("\n```\n\n")
	}

	// Inject deploy info if available (for github stage to reference in PR)
	deployInfoPath := filepath.Join(run.Dir, ".opencode", "deploy-info.json")
	if data, err := os.ReadFile(deployInfoPath); err == nil {
		sb.WriteString("## Deployment Info\n")
		sb.WriteString("This project has been deployed. Include the URL in PR description.\n```json\n")
		sb.WriteString(string(data))
		sb.WriteString("\n```\n\n")
	}

	return sb.String()
}

func (o *Orchestrator) captureLinearTasks(ctx context.Context, run *PipelineRun) {
	tasksPath := filepath.Join(run.Dir, ".opencode", "linear-tasks.json")
	data, err := os.ReadFile(tasksPath)
	if err != nil {
		log.Printf("[%s] No .opencode/linear-tasks.json found", run.CorrelationID[:12])
		return
	}
	log.Printf("[%s] Captured Linear tasks: %s", run.CorrelationID[:12], string(data))
	o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{"linearTasks": string(data)})
}

func (o *Orchestrator) captureDeployInfo(ctx context.Context, run *PipelineRun) {
	deployPath := filepath.Join(run.Dir, ".opencode", "deploy-info.json")
	data, err := os.ReadFile(deployPath)
	if err != nil {
		log.Printf("[%s] No .opencode/deploy-info.json found", run.CorrelationID[:12])
		return
	}
	log.Printf("[%s] Captured deploy info: %s", run.CorrelationID[:12], string(data))
	// Extract URL from JSON
	var info struct {
		URL string `json:"url"`
	}
	if json.Unmarshal(data, &info) == nil && info.URL != "" {
		o.repo.UpdatePipeline(ctx, run.CorrelationID, bson.M{"deployUrl": info.URL})
	}
}

func (o *Orchestrator) ensureGitRepo(dir string) {
	check := exec.Command("git", "rev-parse", "--git-dir")
	check.Dir = dir
	if err := check.Run(); err != nil {
		initCmd := exec.Command("git", "init", "-b", "main")
		initCmd.Dir = dir
		if err := initCmd.Run(); err != nil {
			log.Printf("WARN: git init failed in %s: %v", dir, err)
		}
	}
}

func (o *Orchestrator) checkoutFeatureBranch(dir, correlationID string) {
	// Ensure there's at least one commit on main
	check := exec.Command("git", "rev-parse", "HEAD")
	check.Dir = dir
	if err := check.Run(); err != nil {
		cmd := exec.Command("git", "commit", "--allow-empty", "-m", "Initial commit")
		cmd.Dir = dir
		cmd.Run()
	}

	branchName := fmt.Sprintf("feature/opencode-%s", correlationID[:12])
	cmd := exec.Command("git", "checkout", "-B", branchName)
	cmd.Dir = dir
	if err := cmd.Run(); err != nil {
		log.Printf("WARN: git checkout -B %s failed: %v", branchName, err)
	} else {
		log.Printf("On branch %s in %s", branchName, dir)
	}
}

func (o *Orchestrator) gitCommit(dir, agentID string) {
	o.ensureGitRepo(dir)
	cmd := exec.Command("git", "add", "-A")
	cmd.Dir = dir
	if err := cmd.Run(); err != nil {
		return
	}
	msg := stageCommitMessages[agentID]
	if msg == "" {
		msg = fmt.Sprintf("opencode: %s", agentID)
	}
	cmd = exec.Command("git", "commit", "-m", msg, "--allow-empty")
	cmd.Dir = dir
	cmd.Run()
}


func (run *PipelineRun) appendContextNote(note string) {
	run.contextMu.Lock()
	run.ContextNotes = append(run.ContextNotes, note)
	run.contextMu.Unlock()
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
