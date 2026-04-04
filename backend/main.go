package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"opencode-sdlc/agents"
	"opencode-sdlc/classifier"
	"opencode-sdlc/config"
	"opencode-sdlc/db"
	"opencode-sdlc/handlers"
	"opencode-sdlc/middleware"
	"opencode-sdlc/orchestrator"

	"github.com/gorilla/mux"
	"github.com/rs/cors"
)

func main() {
	cfg := config.Load()

	// Connect to MongoDB
	mongoDB, err := db.Connect(cfg.MongoURI, cfg.MongoDB)
	if err != nil {
		log.Fatalf("Failed to connect to MongoDB: %v", err)
	}
	defer mongoDB.Disconnect()

	repo := db.NewRepository(mongoDB)

	// Seed agents on first startup (idempotent — skipped if agents already exist)
	if count, _ := repo.CountAgents(context.Background()); count == 0 {
		for _, a := range agents.DefaultAgents {
			if err := repo.UpsertAgent(context.Background(), &a); err != nil {
				log.Printf("Warning: failed to seed agent %s: %v", a.AgentID, err)
			}
		}
		log.Printf("Seeded %d agents into database", len(agents.DefaultAgents))
	}

	// Initialize components
	eventBus := orchestrator.NewEventBus(repo, cfg.EventBatchSize, cfg.EventBatchFlushMs)
	defer eventBus.Stop()

	semPool := orchestrator.NewSemaphorePool(cfg.VIPConcurrency, cfg.PROConcurrency)
	orch := orchestrator.New(repo, eventBus, semPool)
	cls := classifier.New(cfg.OpenAIKey)

	// Handlers
	pipelineHandler := handlers.NewPipelineHandler(orch, cls, repo)
	streamHandler := handlers.NewStreamHandler(orch, cfg.WSHeartbeatInterval)
	agentHandler := handlers.NewAgentHandler(repo)
	customerHandler := handlers.NewCustomerHandler(repo)
	openCodeHandler := handlers.NewOpenCodeHandler(cfg.OpenCodeConfigPath)

	// Router for REST endpoints (will be wrapped with CORS)
	api := mux.NewRouter()
	api.Use(middleware.LoggerMiddleware)

	// Pipeline routes
	api.HandleFunc("/pipeline/start", pipelineHandler.Start).Methods("POST")
	api.HandleFunc("/pipeline/pause", pipelineHandler.Pause).Methods("POST")
	api.HandleFunc("/pipeline/resume", pipelineHandler.Resume).Methods("POST")
	api.HandleFunc("/pipeline/status", pipelineHandler.Status).Methods("GET")
	api.HandleFunc("/pipeline/list", pipelineHandler.List).Methods("GET")
	api.HandleFunc("/pipeline/stats", pipelineHandler.Stats).Methods("GET")
	api.HandleFunc("/pipeline/context", pipelineHandler.Context).Methods("POST")

	// Classify & clarify
	api.HandleFunc("/classify", pipelineHandler.Classify).Methods("POST")
	api.HandleFunc("/pipeline/clarify", pipelineHandler.Clarify).Methods("POST")

	// Agents
	api.HandleFunc("/agents", agentHandler.List).Methods("GET")
	api.HandleFunc("/agents/available", agentHandler.Available).Methods("GET")
	api.HandleFunc("/agents/{agentId}", agentHandler.Update).Methods("PUT")

	// OpenCode config info (model, connected MCPs)
	api.HandleFunc("/opencode/info", openCodeHandler.Info).Methods("GET")

	// Customers
	api.HandleFunc("/customers", customerHandler.List).Methods("GET")
	api.HandleFunc("/customers", customerHandler.Create).Methods("POST")
	api.HandleFunc("/customers/get", customerHandler.Get).Methods("GET")

	// Slack integration
	slackHandler := handlers.NewSlackHandler(orch, cls, repo, cfg.SlackSigningSecret, cfg.SlackBotToken, cfg.DefaultProjectDir)
	api.HandleFunc("/slack/events", slackHandler.Events).Methods("POST")
	api.HandleFunc("/slack/command", slackHandler.Command).Methods("POST")

	// Health
	api.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"status":"ok"}`))
	}).Methods("GET")

	// CORS wraps only REST routes
	c := cors.New(cors.Options{
		AllowedOrigins:   []string{cfg.CORSOrigin, "http://localhost:5173", "http://localhost:5174"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"*"},
		AllowCredentials: true,
	})
	corsHandler := c.Handler(api)

	// Top-level mux: WebSocket endpoint goes OUTSIDE cors wrapper
	// so the ResponseWriter keeps http.Hijacker interface intact
	topMux := http.NewServeMux()
	topMux.HandleFunc("/pipeline/stream", streamHandler.Handle)
	topMux.Handle("/", corsHandler)

	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      topMux,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 0, // No timeout for WebSocket connections
		IdleTimeout:  60 * time.Second,
	}

	// Graceful shutdown
	go func() {
		sigCh := make(chan os.Signal, 1)
		signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
		<-sigCh

		log.Println("Shutting down...")
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		srv.Shutdown(ctx)
	}()

	log.Printf("OpenCode SDLC Platform starting on :%s", cfg.Port)
	if err := srv.ListenAndServe(); err != http.ErrServerClosed {
		log.Fatalf("Server error: %v", err)
	}
}
