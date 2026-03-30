package handlers

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	"opencode-sdlc/classifier"
	"opencode-sdlc/db"
	"opencode-sdlc/middleware"
	"opencode-sdlc/orchestrator"
	"opencode-sdlc/pipelines"
)

type SlackHandler struct {
	orch          *orchestrator.Orchestrator
	classifier    *classifier.Classifier
	repo          *db.Repository
	signingSecret string
	botToken      string
	defaultDir    string
}

func NewSlackHandler(
	orch *orchestrator.Orchestrator,
	cls *classifier.Classifier,
	repo *db.Repository,
	signingSecret, botToken, defaultDir string,
) *SlackHandler {
	return &SlackHandler{
		orch:          orch,
		classifier:    cls,
		repo:          repo,
		signingSecret: signingSecret,
		botToken:      botToken,
		defaultDir:    defaultDir,
	}
}

// Slack event payload structures
type slackEventWrapper struct {
	Type      string          `json:"type"`
	Token     string          `json:"token"`
	Challenge string          `json:"challenge"`
	Event     json.RawMessage `json:"event"`
}

type slackEvent struct {
	Type    string `json:"type"`
	Text    string `json:"text"`
	User    string `json:"user"`
	Channel string `json:"channel"`
	TS      string `json:"ts"`
	BotID   string `json:"bot_id"`
}

// Slack slash command payload
type slackSlashCommand struct {
	Command     string `json:"command"`
	Text        string `json:"text"`
	UserID      string `json:"user_id"`
	UserName    string `json:"user_name"`
	ChannelID   string `json:"channel_id"`
	ChannelName string `json:"channel_name"`
	ResponseURL string `json:"response_url"`
	TriggerID   string `json:"trigger_id"`
}

// POST /slack/events — handles Slack Event API (app_mention, message)
func (h *SlackHandler) Events(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}

	// Verify Slack signature
	if h.signingSecret != "" && !h.verifySignature(r, body) {
		http.Error(w, "invalid signature", http.StatusUnauthorized)
		return
	}

	var wrapper slackEventWrapper
	if err := json.Unmarshal(body, &wrapper); err != nil {
		http.Error(w, "bad json", http.StatusBadRequest)
		return
	}

	// Handle URL verification challenge
	if wrapper.Type == "url_verification" {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"challenge": wrapper.Challenge})
		return
	}

	// Handle events
	if wrapper.Type == "event_callback" {
		var evt slackEvent
		if err := json.Unmarshal(wrapper.Event, &evt); err != nil {
			http.Error(w, "bad event", http.StatusBadRequest)
			return
		}

		// Ignore bot messages
		if evt.BotID != "" {
			w.WriteHeader(http.StatusOK)
			return
		}

		// Handle app_mention or direct message
		if evt.Type == "app_mention" || evt.Type == "message" {
			// Respond immediately (Slack requires 3s response)
			w.WriteHeader(http.StatusOK)

			// Process async
			go h.handleQuery(evt.Channel, evt.Text, evt.User)
			return
		}
	}

	w.WriteHeader(http.StatusOK)
}

// POST /slack/command — handles slash commands like /opencode build a snake game
func (h *SlackHandler) Command(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}

	// Verify signature
	if h.signingSecret != "" && !h.verifySignature(r, body) {
		http.Error(w, "invalid signature", http.StatusUnauthorized)
		return
	}

	// Parse form data
	r.Body = io.NopCloser(bytes.NewReader(body))
	r.ParseForm()

	text := r.FormValue("text")
	channelID := r.FormValue("channel_id")
	userID := r.FormValue("user_id")
	responseURL := r.FormValue("response_url")

	if text == "" {
		writeJSON(w, http.StatusOK, map[string]string{
			"response_type": "ephemeral",
			"text":          "Usage: `/opencode <your request>` — e.g. `/opencode build a tic tac toe game with html css js`",
		})
		return
	}

	// Acknowledge immediately
	writeJSON(w, http.StatusOK, map[string]string{
		"response_type": "in_channel",
		"text":          fmt.Sprintf("🚀 Starting pipeline for: *%s*\nClassifying and building...", text),
	})

	// Process async
	go h.handleQueryWithResponse(channelID, text, userID, responseURL)
}

func (h *SlackHandler) handleQuery(channelID, text, userID string) {
	h.handleQueryWithResponse(channelID, text, userID, "")
}

func (h *SlackHandler) handleQueryWithResponse(channelID, text, userID, responseURL string) {
	ctx := context.Background()

	// Strip bot mention from text (e.g. "<@U123456> build a game" → "build a game")
	re := regexp.MustCompile(`<@\w+>\s*`)
	query := strings.TrimSpace(re.ReplaceAllString(text, ""))

	if query == "" {
		h.sendSlackMessage(channelID, "Please provide a query. Example: `build a tic tac toe game with html css js`")
		return
	}

	// Get first customer from DB
	customers, err := h.repo.ListCustomers(ctx)
	if err != nil || len(customers) == 0 {
		h.sendSlackMessage(channelID, "❌ No customers configured. Create one in the dashboard first.")
		return
	}
	customer := customers[0]

	// Classify
	classResult, err := h.classifier.Classify(ctx, query)
	if err != nil {
		h.sendSlackMessage(channelID, fmt.Sprintf("❌ Classification failed: %s", err))
		return
	}

	// Derive project name from query
	projectName := deriveProjectName(query)
	projectDir := filepath.Join(h.defaultDir, projectName)

	// Generate correlation ID
	correlationID := middleware.GenerateCorrelationID()

	// Create correlation
	h.repo.CreateCorrelation(ctx, &db.Correlation{
		CorrelationID:            correlationID,
		CustomerID:               customer.CustomerID,
		OriginalQuery:            query,
		ClassifiedPipeline:       classResult.Pipeline,
		ClassificationConfidence: classResult.Confidence,
		ClassificationReason:     classResult.Reason,
		Status:                   "running",
	})

	// Start pipeline
	err = h.orch.StartPipeline(ctx, customer.CustomerID, customer.Tier, correlationID, classResult.Pipeline, projectDir, classResult.Stages, false)
	if err != nil {
		h.sendSlackMessage(channelID, fmt.Sprintf("❌ Failed to start pipeline: %s", err))
		return
	}

	tmpl := pipelines.GetTemplate(classResult.Pipeline)
	stageNames := make([]string, len(tmpl.Stages))
	for i, s := range tmpl.Stages {
		stageNames[i] = s.AgentID
	}

	msg := fmt.Sprintf(
		"✅ *Pipeline started!*\n"+
			"• *ID:* `%s`\n"+
			"• *Type:* %s (%.0f%% confidence)\n"+
			"• *Stages:* %s\n"+
			"• *Project:* `%s`\n"+
			"• *Dashboard:* http://localhost:5173/pipeline/%s",
		correlationID,
		classResult.Pipeline,
		classResult.Confidence*100,
		strings.Join(stageNames, " → "),
		projectDir,
		correlationID,
	)

	if responseURL != "" {
		h.sendSlackResponse(responseURL, msg)
	} else {
		h.sendSlackMessage(channelID, msg)
	}

	log.Printf("[Slack] Pipeline %s started for query: %s", correlationID, query)
}

func (h *SlackHandler) sendSlackMessage(channelID, text string) {
	if h.botToken == "" {
		log.Printf("[Slack] No bot token, skipping message to %s: %s", channelID, text)
		return
	}

	payload, _ := json.Marshal(map[string]string{
		"channel": channelID,
		"text":    text,
	})

	req, _ := http.NewRequest("POST", "https://slack.com/api/chat.postMessage", bytes.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+h.botToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		log.Printf("[Slack] Failed to send message: %v", err)
		return
	}
	resp.Body.Close()
}

func (h *SlackHandler) sendSlackResponse(responseURL, text string) {
	payload, _ := json.Marshal(map[string]string{
		"response_type": "in_channel",
		"text":          text,
	})

	req, _ := http.NewRequest("POST", responseURL, bytes.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	http.DefaultClient.Do(req)
}

func (h *SlackHandler) verifySignature(r *http.Request, body []byte) bool {
	timestamp := r.Header.Get("X-Slack-Request-Timestamp")
	signature := r.Header.Get("X-Slack-Signature")

	if timestamp == "" || signature == "" {
		return false
	}

	baseString := fmt.Sprintf("v0:%s:%s", timestamp, string(body))
	mac := hmac.New(sha256.New, []byte(h.signingSecret))
	mac.Write([]byte(baseString))
	expected := "v0=" + hex.EncodeToString(mac.Sum(nil))

	return hmac.Equal([]byte(expected), []byte(signature))
}

// deriveProjectName creates a short folder name from the query
func deriveProjectName(query string) string {
	// Extract key words, create a slug
	lower := strings.ToLower(query)
	// Remove common filler words
	for _, w := range []string{"build", "create", "implement", "make", "a", "an", "the", "with", "using", "and", "or", "please", "small", "simple"} {
		lower = strings.ReplaceAll(lower, w, "")
	}
	// Clean up
	re := regexp.MustCompile(`[^a-z0-9]+`)
	slug := re.ReplaceAllString(strings.TrimSpace(lower), "-")
	slug = strings.Trim(slug, "-")

	if len(slug) > 30 {
		slug = slug[:30]
	}
	if slug == "" {
		slug = "project"
	}

	// Add timestamp to avoid collisions
	slug = fmt.Sprintf("%s-%d", slug, time.Now().Unix()%10000)
	return slug
}
