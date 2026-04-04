package db

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Customer represents a tenant
type Customer struct {
	ID         primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	CustomerID string             `bson:"customerId" json:"customerId"`
	Name       string             `bson:"name" json:"name"`
	Tier       string             `bson:"tier" json:"tier"` // "vip" or "pro"
	APIKey     string             `bson:"apiKey" json:"apiKey,omitempty"`
	CreatedAt  time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt  time.Time          `bson:"updatedAt" json:"updatedAt"`
}

// Correlation ties a user request to its pipeline run
type Correlation struct {
	ID                       primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	CorrelationID            string             `bson:"correlationId" json:"correlationId"`
	CustomerID               string             `bson:"customerId" json:"customerId"`
	OriginalQuery            string             `bson:"originalQuery" json:"originalQuery"`
	ClassifiedPipeline       string             `bson:"classifiedPipeline" json:"classifiedPipeline"`
	ClassificationConfidence float64            `bson:"classificationConfidence" json:"classificationConfidence"`
	ClassificationReason     string             `bson:"classificationReason" json:"classificationReason"`
	Status                   string             `bson:"status" json:"status"`
	CreatedAt                time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt                time.Time          `bson:"updatedAt" json:"updatedAt"`
}

// Pipeline represents a full pipeline run
type Pipeline struct {
	ID                primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	CorrelationID     string             `bson:"correlationId" json:"correlationId"`
	CustomerID        string             `bson:"customerId" json:"customerId"`
	Tier              string             `bson:"tier" json:"tier"`
	PipelineTemplate  string             `bson:"pipelineTemplate" json:"pipelineTemplate"`
	ProjectDir        string             `bson:"projectDir" json:"projectDir"`
	Status            string             `bson:"status" json:"status"` // queued|running|paused|done|error
	CurrentStageIndex int                `bson:"currentStageIndex" json:"currentStageIndex"`
	TotalStages       int                `bson:"totalStages" json:"totalStages"`
	PausedAt          *time.Time         `bson:"pausedAt,omitempty" json:"pausedAt,omitempty"`
	ResumedAt         *time.Time         `bson:"resumedAt,omitempty" json:"resumedAt,omitempty"`
	CompletedAt       *time.Time         `bson:"completedAt,omitempty" json:"completedAt,omitempty"`
	ErrorAt           *time.Time         `bson:"errorAt,omitempty" json:"errorAt,omitempty"`
	ErrorMessage      string             `bson:"errorMessage,omitempty" json:"errorMessage,omitempty"`
	GitBranch         string             `bson:"gitBranch" json:"gitBranch"`
	LinearProjectID   string             `bson:"linearProjectId,omitempty" json:"linearProjectId,omitempty"`
	GithubPRUrl       string             `bson:"githubPrUrl,omitempty" json:"githubPrUrl,omitempty"`
	GithubRepoUrl     string             `bson:"githubRepoUrl,omitempty" json:"githubRepoUrl,omitempty"`
	LinearTasks       string             `bson:"linearTasks,omitempty" json:"linearTasks,omitempty"`
	DeployUrl         string             `bson:"deployUrl,omitempty" json:"deployUrl,omitempty"`
	ContextNotes      []string           `bson:"contextNotes,omitempty" json:"contextNotes,omitempty"`
	EffectiveStages   []string           `bson:"effectiveStages,omitempty" json:"effectiveStages,omitempty"` // ordered agentIDs actually running
	IsExistingProject bool               `bson:"isExistingProject,omitempty" json:"isExistingProject,omitempty"`
	// Aggregate token usage and cost across all stages
	TotalCost    float64 `bson:"totalCost,omitempty" json:"totalCost,omitempty"`
	TotalTokens  int     `bson:"totalTokens,omitempty" json:"totalTokens,omitempty"`
	InputTokens  int     `bson:"inputTokens,omitempty" json:"inputTokens,omitempty"`
	OutputTokens int     `bson:"outputTokens,omitempty" json:"outputTokens,omitempty"`
	CreatedAt         time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt         time.Time          `bson:"updatedAt" json:"updatedAt"`
}

// Stage represents one agent invocation within a pipeline
type Stage struct {
	ID                primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	CorrelationID     string             `bson:"correlationId" json:"correlationId"`
	PipelineID        primitive.ObjectID `bson:"pipelineId" json:"pipelineId"`
	StageIndex        int                `bson:"stageIndex" json:"stageIndex"`
	StageName         string             `bson:"stageName" json:"stageName"`
	AgentID           string             `bson:"agentId" json:"agentId"`
	OpenCodeSessionID string             `bson:"opencodeSessionId" json:"opencodeSessionId"`
	Status            string             `bson:"status" json:"status"` // pending|running|completed|error|paused
	Prompt            string             `bson:"prompt" json:"prompt"`
	OutputFile        string             `bson:"outputFile,omitempty" json:"outputFile,omitempty"`
	OutputFilePath    string             `bson:"outputFilePath,omitempty" json:"outputFilePath,omitempty"`
	GitCommitHash     string             `bson:"gitCommitHash,omitempty" json:"gitCommitHash,omitempty"`
	StartedAt         *time.Time         `bson:"startedAt,omitempty" json:"startedAt,omitempty"`
	CompletedAt       *time.Time         `bson:"completedAt,omitempty" json:"completedAt,omitempty"`
	DurationMs        *int64             `bson:"durationMs,omitempty" json:"durationMs,omitempty"`
	ErrorMessage      string             `bson:"errorMessage,omitempty" json:"errorMessage,omitempty"`
	// Token usage and cost for this stage
	Cost         float64 `bson:"cost,omitempty" json:"cost,omitempty"`
	TotalTokens  int     `bson:"totalTokens,omitempty" json:"totalTokens,omitempty"`
	InputTokens  int     `bson:"inputTokens,omitempty" json:"inputTokens,omitempty"`
	OutputTokens int     `bson:"outputTokens,omitempty" json:"outputTokens,omitempty"`
}

// Event represents a single line of agent output or a lifecycle event
type Event struct {
	ID              primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	CorrelationID   string             `bson:"correlationId" json:"correlationId"`
	StageID         primitive.ObjectID `bson:"stageId,omitempty" json:"stageId,omitempty"`
	StageIndex      int                `bson:"stageIndex" json:"stageIndex"`
	AgentID         string             `bson:"agentId" json:"agentId"`
	EventType       string             `bson:"eventType" json:"eventType"`
	Source          string             `bson:"source,omitempty" json:"source,omitempty"` // stdout|stderr
	Line            string             `bson:"line,omitempty" json:"line,omitempty"`
	ANSIStripped    string             `bson:"ansiStripped,omitempty" json:"ansiStripped,omitempty"`
	SequenceNumber  int64              `bson:"sequenceNumber" json:"sequenceNumber"`
	Timestamp       time.Time          `bson:"timestamp" json:"timestamp"`
	// Additional payload fields for lifecycle events
	StageName       string             `bson:"stageName,omitempty" json:"stageName,omitempty"`
	TotalStages     int                `bson:"totalStages,omitempty" json:"totalStages,omitempty"`
	DurationMs      *int64             `bson:"durationMs,omitempty" json:"durationMs,omitempty"`
	OutputFile      string             `bson:"outputFile,omitempty" json:"outputFile,omitempty"`
	PausedAfterStage *int              `bson:"pausedAfterStage,omitempty" json:"pausedAfterStage,omitempty"`
	Message         string             `bson:"message,omitempty" json:"message,omitempty"`
	GithubPRUrl     string             `bson:"githubPrUrl,omitempty" json:"githubPrUrl,omitempty"`
	TotalDurationMs *int64             `bson:"totalDurationMs,omitempty" json:"totalDurationMs,omitempty"`
}

// AgentConfig stores configurable agent definitions in the database
type AgentConfig struct {
	ID          primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	AgentID     string             `bson:"agentId" json:"agentId"`
	Role        string             `bson:"role" json:"role"`
	Model       string             `bson:"model" json:"model"`
	Description string             `bson:"description" json:"description"`
	Required    bool               `bson:"required" json:"required"` // always included, cannot be disabled
	Enabled     bool               `bson:"enabled" json:"enabled"`   // globally enabled/disabled
	Order       int                `bson:"order" json:"order"`       // display/execution order
	TierAccess  []string           `bson:"tierAccess" json:"tierAccess"`
	CreatedAt   time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt   time.Time          `bson:"updatedAt" json:"updatedAt"`
}

// AgentOutput stores the full output content from a stage
type AgentOutput struct {
	ID            primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	CorrelationID string             `bson:"correlationId" json:"correlationId"`
	StageID       primitive.ObjectID `bson:"stageId" json:"stageId"`
	StageIndex    int                `bson:"stageIndex" json:"stageIndex"`
	AgentID       string             `bson:"agentId" json:"agentId"`
	OutputFile    string             `bson:"outputFile" json:"outputFile"`
	Content       string             `bson:"content" json:"content"`
	SavedAt       time.Time          `bson:"savedAt" json:"savedAt"`
}
