package middleware

import (
	"fmt"
	"net/http"

	"github.com/google/uuid"
)

func GenerateCorrelationID() string {
	return fmt.Sprintf("cid_%s", uuid.New().String())
}

func CorrelationIDMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		next.ServeHTTP(w, r)
	})
}
