package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"time"

	"opencode-sdlc/orchestrator"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 4096,
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all origins in dev
	},
}

type StreamHandler struct {
	orch          *orchestrator.Orchestrator
	heartbeatInterval time.Duration
}

func NewStreamHandler(orch *orchestrator.Orchestrator, heartbeatInterval time.Duration) *StreamHandler {
	return &StreamHandler{orch: orch, heartbeatInterval: heartbeatInterval}
}

// GET /pipeline/stream (WebSocket upgrade)
func (h *StreamHandler) Handle(w http.ResponseWriter, r *http.Request) {
	correlationID := r.URL.Query().Get("correlationId")
	if correlationID == "" {
		http.Error(w, "correlationId required", http.StatusBadRequest)
		return
	}

	lastSeqStr := r.URL.Query().Get("lastSeq")
	lastSeq, _ := strconv.ParseInt(lastSeqStr, 10, 64)

	log.Printf("WebSocket connection request for %s", correlationID)

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WebSocket upgrade failed: %v", err)
		return
	}
	defer conn.Close()

	log.Printf("WebSocket connected for %s", correlationID)

	// Replay missed events from MongoDB
	if lastSeq > 0 {
		events, err := h.orch.GetRepo().GetEventsSince(r.Context(), correlationID, lastSeq)
		if err == nil {
			for _, evt := range events {
				data, _ := json.Marshal(evt)
				if err := conn.WriteMessage(websocket.TextMessage, data); err != nil {
					return
				}
			}
		}
	} else {
		// Send all historical events for this pipeline
		events, err := h.orch.GetRepo().GetAllEvents(r.Context(), correlationID)
		if err == nil {
			for _, evt := range events {
				data, _ := json.Marshal(evt)
				if err := conn.WriteMessage(websocket.TextMessage, data); err != nil {
					return
				}
			}
		}
	}

	// Subscribe to live events
	sub, unsubscribe := h.orch.GetEventBus().Subscribe(correlationID)
	defer unsubscribe()

	// Read pump (handles pings/close from client)
	done := make(chan struct{})
	go func() {
		defer close(done)
		for {
			_, _, err := conn.ReadMessage()
			if err != nil {
				return
			}
		}
	}()

	// Heartbeat ticker
	heartbeat := time.NewTicker(h.heartbeatInterval)
	defer heartbeat.Stop()

	for {
		select {
		case event, ok := <-sub.Ch:
			if !ok {
				return
			}
			data, err := json.Marshal(event)
			if err != nil {
				continue
			}
			if err := conn.WriteMessage(websocket.TextMessage, data); err != nil {
				return
			}

		case <-heartbeat.C:
			if err := conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}

		case <-done:
			return
		}
	}
}
