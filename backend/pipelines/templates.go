package pipelines

type StageDef struct {
	Name       string `json:"name"`
	AgentID    string `json:"agentId"`
	OutputFile string `json:"outputFile"`
}

type Template struct {
	ID              string     `json:"id"`
	TriggerKeywords []string   `json:"triggerKeywords"`
	Stages          []StageDef `json:"stages"`
	MinTier         string     `json:"minTier"` // "pro" or "vip"
}

var Templates = map[string]*Template{
	"bug-fix": {
		ID:              "bug-fix",
		TriggerKeywords: []string{"bug", "crash", "fix", "error", "failing"},
		MinTier:         "pro",
		Stages: []StageDef{
			{Name: "Debug & Fix", AgentID: "debugger", OutputFile: "fix-report.md"},
			{Name: "QA & Testing", AgentID: "testing", OutputFile: "test-report.md"},
			{Name: "Code Review", AgentID: "code-review", OutputFile: "review-report.md"},
			{Name: "GitHub", AgentID: "github", OutputFile: "github-report.md"},
		},
	},
	"feature": {
		ID:              "feature",
		TriggerKeywords: []string{"add", "implement", "build", "create"},
		MinTier:         "pro",
		Stages: []StageDef{
			{Name: "Architecture", AgentID: "architect", OutputFile: "architecture.md"},
			{Name: "Task Breakdown", AgentID: "task-breakdown", OutputFile: "task-breakdown.md"},
			{Name: "Implementation", AgentID: "coding", OutputFile: "implementation-report.md"},
			{Name: "QA & Testing", AgentID: "testing", OutputFile: "test-report.md"},
			{Name: "Code Review", AgentID: "code-review", OutputFile: "review-report.md"},
			{Name: "GitHub", AgentID: "github", OutputFile: "github-report.md"},
			{Name: "Deploy", AgentID: "deploy", OutputFile: "deploy-report.md"},
		},
	},
	"code-review-only": {
		ID:              "code-review-only",
		TriggerKeywords: []string{"review", "check", "feedback", "look at"},
		MinTier:         "pro",
		Stages: []StageDef{
			{Name: "Code Review", AgentID: "code-review", OutputFile: "review-report.md"},
		},
	},
	"documentation": {
		ID:              "documentation",
		TriggerKeywords: []string{"docs", "readme", "document", "explain"},
		MinTier:         "pro",
		Stages: []StageDef{
			{Name: "Documentation", AgentID: "docs", OutputFile: "documentation.md"},
			{Name: "Code Review", AgentID: "code-review", OutputFile: "review-report.md"},
		},
	},
	"security-audit": {
		ID:              "security-audit",
		TriggerKeywords: []string{"security", "audit", "owasp", "vulnerable"},
		MinTier:         "vip",
		Stages: []StageDef{
			{Name: "Security Audit", AgentID: "security", OutputFile: "security-audit.md"},
			{Name: "Fix Vulnerabilities", AgentID: "coding", OutputFile: "security-fixes.md"},
			{Name: "Security Verify", AgentID: "security", OutputFile: "security-verify.md"},
			{Name: "GitHub", AgentID: "github", OutputFile: "github-report.md"},
		},
	},
	"full-build": {
		ID:              "full-build",
		TriggerKeywords: []string{"prd", "from scratch", "greenfield", "new project"},
		MinTier:         "vip",
		Stages: []StageDef{
			{Name: "Requirements", AgentID: "requirements", OutputFile: "requirements.md"},
			{Name: "Architecture", AgentID: "architect", OutputFile: "architecture.md"},
			{Name: "Task Breakdown", AgentID: "task-breakdown", OutputFile: "task-breakdown.md"},
			{Name: "Implementation", AgentID: "coding", OutputFile: "implementation-report.md"},
			{Name: "QA & Testing", AgentID: "testing", OutputFile: "test-report.md"},
			{Name: "Security Audit", AgentID: "security", OutputFile: "security-audit.md"},
			{Name: "Code Review", AgentID: "code-review", OutputFile: "review-report.md"},
			{Name: "GitHub", AgentID: "github", OutputFile: "github-report.md"},
			{Name: "Deploy", AgentID: "deploy", OutputFile: "deploy-report.md"},
		},
	},
}

func GetTemplate(id string) *Template {
	return Templates[id]
}

func IsTierAllowed(templateID, tier string) bool {
	t, ok := Templates[templateID]
	if !ok {
		return false
	}
	if t.MinTier == "pro" {
		return tier == "pro" || tier == "vip"
	}
	return tier == "vip"
}

func GetAllTemplates() []*Template {
	var result []*Template
	for _, t := range Templates {
		result = append(result, t)
	}
	return result
}
