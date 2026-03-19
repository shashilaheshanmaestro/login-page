package config

import (
	"os"
	"strconv"
	"time"

	"github.com/joho/godotenv"
)

type Config struct {
	MongoURI    string
	MongoDB     string
	Port        string
	CORSOrigin  string
	LogLevel    string
	OpenAIKey   string
	GithubPAT   string

	SlackBotToken     string
	SlackSigningSecret string
	DefaultProjectDir string

	VIPConcurrency int
	PROConcurrency int

	WSHeartbeatInterval time.Duration
	EventBatchSize      int
	EventBatchFlushMs   int

	OpenCodeConfigPath string
}

func Load() *Config {
	godotenv.Load()

	return &Config{
		MongoURI:    getEnv("MONGODB_URI", "mongodb://localhost:27017"),
		MongoDB:     getEnv("MONGODB_DB", "opencode_sdlc"),
		Port:        getEnv("PORT", "8083"),
		CORSOrigin:  getEnv("CORS_ORIGIN", "http://localhost:5173"),
		LogLevel:    getEnv("LOG_LEVEL", "info"),
		OpenAIKey:   getEnv("OPENAI_API_KEY", ""),
		GithubPAT:   getEnv("GITHUB_PAT", ""),

		VIPConcurrency: getEnvInt("VIP_CONCURRENCY", 8),
		PROConcurrency: getEnvInt("PRO_CONCURRENCY", 3),

		WSHeartbeatInterval: time.Duration(getEnvInt("WS_HEARTBEAT_INTERVAL_S", 30)) * time.Second,
		EventBatchSize:      getEnvInt("EVENT_BATCH_SIZE", 50),
		EventBatchFlushMs:   getEnvInt("EVENT_BATCH_FLUSH_MS", 100),

		OpenCodeConfigPath: getEnv("OPENCODE_CONFIG_PATH", "~/.config/opencode/opencode.json"),

		SlackBotToken:      getEnv("SLACK_BOT_TOKEN", ""),
		SlackSigningSecret: getEnv("SLACK_SIGNING_SECRET", ""),
		DefaultProjectDir:  getEnv("DEFAULT_PROJECT_DIR", "/Users/heshan/Desktop/projects"),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	if v := os.Getenv(key); v != "" {
		if i, err := strconv.Atoi(v); err == nil {
			return i
		}
	}
	return fallback
}
