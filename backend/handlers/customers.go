package handlers

import (
	"encoding/json"
	"net/http"

	"opencode-sdlc/db"
)

type CustomerHandler struct {
	repo *db.Repository
}

func NewCustomerHandler(repo *db.Repository) *CustomerHandler {
	return &CustomerHandler{repo: repo}
}

// GET /customers
func (h *CustomerHandler) List(w http.ResponseWriter, r *http.Request) {
	customers, err := h.repo.ListCustomers(r.Context())
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to list customers"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]interface{}{"customers": customers})
}

// POST /customers
func (h *CustomerHandler) Create(w http.ResponseWriter, r *http.Request) {
	var req struct {
		CustomerID string `json:"customerId"`
		Name       string `json:"name"`
		Tier       string `json:"tier"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}

	if req.CustomerID == "" || req.Name == "" || req.Tier == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "customerId, name, and tier required"})
		return
	}

	if req.Tier != "vip" && req.Tier != "pro" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "tier must be 'vip' or 'pro'"})
		return
	}

	customer := &db.Customer{
		CustomerID: req.CustomerID,
		Name:       req.Name,
		Tier:       req.Tier,
	}

	if err := h.repo.CreateCustomer(r.Context(), customer); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "failed to create customer"})
		return
	}

	writeJSON(w, http.StatusCreated, customer)
}

// GET /customers/:id
func (h *CustomerHandler) Get(w http.ResponseWriter, r *http.Request) {
	customerID := r.URL.Query().Get("id")
	if customerID == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "id required"})
		return
	}

	customer, err := h.repo.GetCustomer(r.Context(), customerID)
	if err != nil {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "customer not found"})
		return
	}

	writeJSON(w, http.StatusOK, customer)
}
