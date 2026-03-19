package classifier

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"opencode-sdlc/pipelines"
)

type ClassifyResult struct {
	Pipeline   string   `json:"pipeline"`
	Confidence float64  `json:"confidence"`
	Reason     string   `json:"reason"`
	Stages     []string `json:"stages,omitempty"` // recommended stages (agent IDs)
}

type Classifier struct {
	apiKey string
}

func New(apiKey string) *Classifier {
	return &Classifier{apiKey: apiKey}
}

func (c *Classifier) Classify(ctx context.Context, query string) (*ClassifyResult, error) {
	// Always prefer LLM for accurate classification
	if c.apiKey != "" {
		result, err := c.llmClassify(ctx, query)
		if err == nil {
			return result, nil
		}
		// LLM failed, fall through to keyword
	}

	// Keyword fallback
	if kw := c.keywordMatch(query); kw != nil {
		return kw, nil
	}

	// Ultimate fallback
	return &ClassifyResult{
		Pipeline:   "feature",
		Confidence: 0.3,
		Reason:     "Default fallback",
	}, nil
}

func (c *Classifier) keywordMatch(query string) *ClassifyResult {
	lower := strings.ToLower(query)

	type match struct {
		id         string
		confidence float64
		hits       int
	}

	var best *match
	for id, tmpl := range pipelines.Templates {
		hits := 0
		for _, kw := range tmpl.TriggerKeywords {
			if strings.Contains(lower, kw) {
				hits++
			}
		}
		if hits > 0 {
			conf := float64(hits) / float64(len(tmpl.TriggerKeywords))
			if conf > 1 {
				conf = 1
			}
			if best == nil || hits > best.hits {
				best = &match{id: id, confidence: conf, hits: hits}
			}
		}
	}

	if best != nil {
		return &ClassifyResult{
			Pipeline:   best.id,
			Confidence: best.confidence,
			Reason:     fmt.Sprintf("Keyword match (%d keywords)", best.hits),
		}
	}
	return nil
}

func (c *Classifier) llmClassify(ctx context.Context, query string) (*ClassifyResult, error) {
	pipelineList := ""
	for id, tmpl := range pipelines.Templates {
		stages := make([]string, len(tmpl.Stages))
		for i, s := range tmpl.Stages {
			stages[i] = s.AgentID
		}
		pipelineList += fmt.Sprintf("- %s (keywords: %s, stages: %s)\n",
			id, strings.Join(tmpl.TriggerKeywords, ", "), strings.Join(stages, " → "))
	}

	systemPrompt := `You are a pipeline classifier for an AI coding platform. Given a user query, classify it into one of these pipelines:

` + pipelineList + `

Rules:
- "build", "create", "implement" queries → "feature" pipeline
- "from scratch", "greenfield", "new project", "prd" → "full-build" pipeline
- "bug", "fix", "crash", "error" → "bug-fix" pipeline
- "review", "check" → "code-review-only" pipeline
- "docs", "readme" → "documentation" pipeline
- "security", "audit" → "security-audit" pipeline
- Pay attention to NEGATIONS: if user says "no tests", "no QA", "no github", those stages should be excluded
- Return recommended stages to INCLUDE based on the user's intent

Respond with ONLY a JSON object: {"pipeline": "<id>", "confidence": <0.0-1.0>, "reason": "<short reason>", "stages": ["agentId1", "agentId2"]}`

	body, _ := json.Marshal(map[string]interface{}{
		"model":      "gpt-4o-mini",
		"max_tokens": 150,
		"messages": []map[string]string{
			{"role": "system", "content": systemPrompt},
			{"role": "user", "content": query},
		},
		"temperature": 0,
	})

	req, _ := http.NewRequestWithContext(ctx, "POST", "https://api.openai.com/v1/chat/completions", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+c.apiKey)

	client := &http.Client{Timeout: 15 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != 200 {
		bodyBytes, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("OpenAI API error %d: %s", resp.StatusCode, string(bodyBytes))
	}

	var apiResp struct {
		Choices []struct {
			Message struct {
				Content string `json:"content"`
			} `json:"message"`
		} `json:"choices"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&apiResp); err != nil {
		return nil, err
	}

	if len(apiResp.Choices) == 0 {
		return nil, fmt.Errorf("empty response from OpenAI classifier")
	}

	text := apiResp.Choices[0].Message.Content
	// Extract JSON from response
	start := strings.Index(text, "{")
	end := strings.LastIndex(text, "}")
	if start == -1 || end == -1 {
		return nil, fmt.Errorf("no JSON in classifier response: %s", text)
	}

	var result ClassifyResult
	if err := json.Unmarshal([]byte(text[start:end+1]), &result); err != nil {
		return nil, err
	}

	// Validate pipeline exists
	if pipelines.GetTemplate(result.Pipeline) == nil {
		return nil, fmt.Errorf("classifier returned unknown pipeline: %s", result.Pipeline)
	}

	return &result, nil
}
