package handlers

import (
	"encoding/json"
	"net/http"

	"opencode-sdlc/agents"
	"opencode-sdlc/db"

	"github.com/gorilla/mux"
	"go.mongodb.org/mongo-driver/bson"
)

type AgentHandler struct {
	repo *db.Repository
}

func NewAgentHandler(repo *db.Repository) *AgentHandler {
	return &AgentHandler{repo: repo}
}

// GET /agents — list all agents
func (h *AgentHandler) List(w http.ResponseWriter, r *http.Request) {
	all, err := h.repo.ListAgents(r.Context())
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, all)
}

// GET /agents/available?customerId=<id> — list enabled agents for a customer's tier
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

	all, err := h.repo.ListAgents(r.Context())
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	available := agents.GetAgentsForTier(all, customer.Tier)
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"customerId": customerID,
		"tier":       customer.Tier,
		"agents":     available,
	})
}

// PUT /agents/{agentId} — update agent fields (enabled, model, role, description)
func (h *AgentHandler) Update(w http.ResponseWriter, r *http.Request) {
	agentID := mux.Vars(r)["agentId"]

	existing, err := h.repo.GetAgent(r.Context(), agentID)
	if err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "agent not found"})
		return
	}

	var body struct {
		Enabled     *bool   `json:"enabled"`
		Model       *string `json:"model"`
		Role        *string `json:"role"`
		Description *string `json:"description"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid body"})
		return
	}

	// required agents cannot be disabled
	if existing.Required && body.Enabled != nil && !*body.Enabled {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "cannot disable a required agent"})
		return
	}

	update := bson.M{}
	if body.Enabled != nil {
		update["enabled"] = *body.Enabled
	}
	if body.Model != nil {
		update["model"] = *body.Model
	}
	if body.Role != nil {
		update["role"] = *body.Role
	}
	if body.Description != nil {
		update["description"] = *body.Description
	}

	if len(update) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "no fields to update"})
		return
	}

	if err := h.repo.UpdateAgent(r.Context(), agentID, update); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	updated, _ := h.repo.GetAgent(r.Context(), agentID)
	writeJSON(w, http.StatusOK, updated)
}
