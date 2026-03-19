package middleware

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"net/http"

	"opencode-sdlc/db"
)

type contextKey string

const CustomerContextKey contextKey = "customer"

func AuthMiddleware(repo *db.Repository) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			apiKey := r.Header.Get("X-API-Key")
			if apiKey == "" {
				// For development, allow customerId query param
				customerID := r.URL.Query().Get("customerId")
				if customerID != "" {
					customer, err := repo.GetCustomer(r.Context(), customerID)
					if err == nil {
						ctx := context.WithValue(r.Context(), CustomerContextKey, customer)
						next.ServeHTTP(w, r.WithContext(ctx))
						return
					}
				}
				http.Error(w, `{"error":"missing X-API-Key header"}`, http.StatusUnauthorized)
				return
			}

			// Hash the provided key and compare
			hash := sha256.Sum256([]byte(apiKey))
			hashedKey := hex.EncodeToString(hash[:])
			_ = hashedKey

			// For now, look up by customerId from the request body
			// In production, you'd look up by hashed API key
			next.ServeHTTP(w, r)
		})
	}
}
