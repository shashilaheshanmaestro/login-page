package handlers

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

type OpenCodeHandler struct {
	configPath string
}

func NewOpenCodeHandler(configPath string) *OpenCodeHandler {
	return &OpenCodeHandler{configPath: expandTilde(configPath)}
}

type mcpServerInfo struct {
	Name    string `json:"name"`
	Type    string `json:"type,omitempty"`
	Command string `json:"command,omitempty"`
}

// GET /opencode/info — returns model, connected MCPs, and config path
func (h *OpenCodeHandler) Info(w http.ResponseWriter, r *http.Request) {
	data, err := os.ReadFile(h.configPath)
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]interface{}{
			"model":      "unknown",
			"mcpServers": []mcpServerInfo{},
			"configPath": h.configPath,
			"error":      "could not read opencode config: " + err.Error(),
		})
		return
	}

	var cfg map[string]json.RawMessage
	if err := json.Unmarshal(data, &cfg); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not parse opencode config"})
		return
	}

	// Extract current model
	model := "unknown"
	if raw, ok := cfg["model"]; ok {
		json.Unmarshal(raw, &model)
	}

	// Extract MCP server list (names + type only — no secrets)
	var mcpServers []mcpServerInfo
	if raw, ok := cfg["mcp"]; ok {
		var mcps map[string]map[string]json.RawMessage
		if err := json.Unmarshal(raw, &mcps); err == nil {
			for name, server := range mcps {
				info := mcpServerInfo{Name: name}
				if t, ok := server["type"]; ok {
					json.Unmarshal(t, &info.Type)
				}
				if c, ok := server["command"]; ok {
					json.Unmarshal(c, &info.Command)
				}
				mcpServers = append(mcpServers, info)
			}
		}
	}

	writeJSON(w, http.StatusOK, map[string]interface{}{
		"model":      model,
		"mcpServers": mcpServers,
		"configPath": h.configPath,
	})
}

func expandTilde(path string) string {
	if !strings.HasPrefix(path, "~/") {
		return path
	}
	home, err := os.UserHomeDir()
	if err != nil {
		return path
	}
	return filepath.Join(home, path[2:])
}
