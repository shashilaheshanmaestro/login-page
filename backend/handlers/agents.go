package handlers

import (
	"net/http"

	"opencode-sdlc/agents"
	"opencode-sdlc/db"
)

type AgentHandler struct {
	repo *db.Repository
}

func NewAgentHandler(repo *db.Repository) *AgentHandler {
	return &AgentHandler{repo: repo}
}

// GET /agents/available
func (h *AgentHandler) Available(w http.ResponseWriter, r *http.Request) {
	customerID := r.URL.Query().Get("customerId")
	if customerID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "customerId required"})
		return
	}

	customer, err := h.repo.GetCustomer(r.Context(), customerID)
	if err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "customer not found"})
		return
	}

	available := agents.GetAgentsForTier(customer.Tier)
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"customerId": customerID,
		"tier":       customer.Tier,
		"agents":     available,
	})
}
