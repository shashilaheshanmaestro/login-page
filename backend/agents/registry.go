package agents

import "opencode-sdlc/db"

// AgentDef is the lightweight struct used at runtime (e.g. in orchestrator prompts).
type AgentDef struct {
	ID          string `json:"id"`
	Role        string `json:"role"`
	Model       string `json:"model"`
	Description string `json:"description"`
}

// DefaultAgents is the seed list used to populate the database on first startup.
// required=true  → always included in every pipeline, cannot be disabled from the UI.
// required=false → optional, can be toggled on/off per installation.
var DefaultAgents = []db.AgentConfig{
	{AgentID: "requirements", Role: "Requirements Analyst", Model: "claude-opus-4-5", Description: "Gather and document requirements", Required: true, Enabled: true, Order: 1, TierAccess: []string{"vip"}},
	{AgentID: "architect", Role: "System Architect", Model: "claude-opus-4-5", Description: "System design, ADRs, diagrams", Required: true, Enabled: true, Order: 2, TierAccess: []string{"vip", "pro"}},
	{AgentID: "coding", Role: "Developer", Model: "claude-sonnet-4-5", Description: "Implement features, refactor code", Required: true, Enabled: true, Order: 3, TierAccess: []string{"vip", "pro"}},
	{AgentID: "task-breakdown", Role: "Task Planner", Model: "claude-sonnet-4-5", Description: "Break work into Linear issues with estimates", Required: false, Enabled: true, Order: 4, TierAccess: []string{"vip", "pro"}},
	{AgentID: "debugger", Role: "Debugger", Model: "claude-sonnet-4-5", Description: "Root cause analysis, bug fixes", Required: false, Enabled: true, Order: 5, TierAccess: []string{"vip"}},
	{AgentID: "testing", Role: "QA Engineer", Model: "claude-sonnet-4-5", Description: "Unit, integration, e2e tests", Required: false, Enabled: true, Order: 6, TierAccess: []string{"vip"}},
	{AgentID: "security", Role: "Security Engineer", Model: "claude-opus-4-5", Description: "OWASP audit, vulnerability fixes", Required: false, Enabled: true, Order: 7, TierAccess: []string{"vip"}},
	{AgentID: "code-review", Role: "Code Reviewer", Model: "claude-sonnet-4-5", Description: "PR review, quality scoring", Required: false, Enabled: true, Order: 8, TierAccess: []string{"vip", "pro"}},
	{AgentID: "docs", Role: "Technical Writer", Model: "claude-haiku-4-5", Description: "README, API docs, guides", Required: false, Enabled: true, Order: 9, TierAccess: []string{"vip"}},
	{AgentID: "github", Role: "Git Ops", Model: "claude-sonnet-4-5", Description: "Git ops, PRs, merges", Required: false, Enabled: true, Order: 10, TierAccess: []string{"vip", "pro"}},
	{AgentID: "deploy", Role: "DevOps Engineer", Model: "claude-sonnet-4-5", Description: "Deploy to Railway and get public URL", Required: false, Enabled: true, Order: 11, TierAccess: []string{"vip", "pro"}},
}

// FromConfig converts a db.AgentConfig to the lightweight AgentDef used at runtime.
func FromConfig(a db.AgentConfig) AgentDef {
	return AgentDef{ID: a.AgentID, Role: a.Role, Model: a.Model, Description: a.Description}
}

// GetAgentsForTier returns enabled agents accessible to the given tier (legacy helper, still used in handlers).
func GetAgentsForTier(configs []db.AgentConfig, tier string) []AgentDef {
	var result []AgentDef
	for _, a := range configs {
		if !a.Enabled {
			continue
		}
		for _, t := range a.TierAccess {
			if t == tier {
				result = append(result, FromConfig(a))
				break
			}
		}
	}
	return result
}

// IsAgentAllowed returns true if the agent is enabled and accessible to the tier.
func IsAgentAllowed(configs []db.AgentConfig, tier, agentID string) bool {
	for _, a := range configs {
		if a.AgentID != agentID || !a.Enabled {
			continue
		}
		for _, t := range a.TierAccess {
			if t == tier {
				return true
			}
		}
	}
	return false
}
