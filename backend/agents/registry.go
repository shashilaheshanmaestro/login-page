package agents

type AgentDef struct {
	ID          string `json:"id"`
	Role        string `json:"role"`
	Model       string `json:"model"`
	Description string `json:"description"`
}

var Registry = map[string]AgentDef{
	"requirements": {ID: "requirements", Role: "Requirements Analyst", Model: "claude-opus-4-5", Description: "Gather and document requirements"},
	"architect":    {ID: "architect", Role: "System Architect", Model: "claude-opus-4-5", Description: "System design, ADRs, diagrams"},
	"coding":       {ID: "coding", Role: "Developer", Model: "claude-sonnet-4-5", Description: "Implement features, refactor code"},
	"debugger":     {ID: "debugger", Role: "Debugger", Model: "claude-sonnet-4-5", Description: "Root cause analysis, bug fixes"},
	"testing":      {ID: "testing", Role: "QA Engineer", Model: "claude-sonnet-4-5", Description: "Unit, integration, e2e tests"},
	"security":     {ID: "security", Role: "Security Engineer", Model: "claude-opus-4-5", Description: "OWASP audit, vulnerability fixes"},
	"code-review":  {ID: "code-review", Role: "Code Reviewer", Model: "claude-sonnet-4-5", Description: "PR review, quality scoring"},
	"docs":         {ID: "docs", Role: "Technical Writer", Model: "claude-haiku-4-5", Description: "README, API docs, guides"},
	"github":       {ID: "github", Role: "Git Ops", Model: "claude-sonnet-4-5", Description: "Git ops, PRs, merges"},
}

// TierAccess defines which agents each tier can use
var TierAccess = map[string][]string{
	"vip": {"requirements", "architect", "coding", "debugger", "testing", "security", "code-review", "docs", "github"},
	"pro": {"architect", "coding", "code-review"},
}

func GetAgentsForTier(tier string) []AgentDef {
	ids, ok := TierAccess[tier]
	if !ok {
		return nil
	}
	var result []AgentDef
	for _, id := range ids {
		if a, exists := Registry[id]; exists {
			result = append(result, a)
		}
	}
	return result
}

func IsAgentAllowed(tier, agentID string) bool {
	ids, ok := TierAccess[tier]
	if !ok {
		return false
	}
	for _, id := range ids {
		if id == agentID {
			return true
		}
	}
	return false
}
