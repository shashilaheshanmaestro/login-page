package db

import (
	"context"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type Repository struct {
	db *MongoDB
}

func NewRepository(db *MongoDB) *Repository {
	return &Repository{db: db}
}

// ── Customers ──

func (r *Repository) CreateCustomer(ctx context.Context, c *Customer) error {
	c.CreatedAt = time.Now()
	c.UpdatedAt = time.Now()
	res, err := r.db.Customers.InsertOne(ctx, c)
	if err != nil {
		return err
	}
	c.ID = res.InsertedID.(primitive.ObjectID)
	return nil
}

func (r *Repository) GetCustomer(ctx context.Context, customerID string) (*Customer, error) {
	var c Customer
	err := r.db.Customers.FindOne(ctx, bson.M{"customerId": customerID}).Decode(&c)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *Repository) ListCustomers(ctx context.Context) ([]Customer, error) {
	cursor, err := r.db.Customers.Find(ctx, bson.M{}, options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}))
	if err != nil {
		return nil, err
	}
	var customers []Customer
	if err := cursor.All(ctx, &customers); err != nil {
		return nil, err
	}
	return customers, nil
}

// ── Correlations ──

func (r *Repository) CreateCorrelation(ctx context.Context, c *Correlation) error {
	c.CreatedAt = time.Now()
	c.UpdatedAt = time.Now()
	res, err := r.db.Correlations.InsertOne(ctx, c)
	if err != nil {
		return err
	}
	c.ID = res.InsertedID.(primitive.ObjectID)
	return nil
}

func (r *Repository) GetCorrelation(ctx context.Context, correlationID string) (*Correlation, error) {
	var c Correlation
	err := r.db.Correlations.FindOne(ctx, bson.M{"correlationId": correlationID}).Decode(&c)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *Repository) UpdateCorrelationStatus(ctx context.Context, correlationID, status string) error {
	_, err := r.db.Correlations.UpdateOne(ctx,
		bson.M{"correlationId": correlationID},
		bson.M{"$set": bson.M{"status": status, "updatedAt": time.Now()}},
	)
	return err
}

// ── Pipelines ──

func (r *Repository) CreatePipeline(ctx context.Context, p *Pipeline) error {
	p.CreatedAt = time.Now()
	p.UpdatedAt = time.Now()
	res, err := r.db.Pipelines.InsertOne(ctx, p)
	if err != nil {
		return err
	}
	p.ID = res.InsertedID.(primitive.ObjectID)
	return nil
}

func (r *Repository) GetPipeline(ctx context.Context, correlationID string) (*Pipeline, error) {
	var p Pipeline
	err := r.db.Pipelines.FindOne(ctx, bson.M{"correlationId": correlationID}).Decode(&p)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *Repository) UpdatePipeline(ctx context.Context, correlationID string, update bson.M) error {
	update["updatedAt"] = time.Now()
	_, err := r.db.Pipelines.UpdateOne(ctx,
		bson.M{"correlationId": correlationID},
		bson.M{"$set": update},
	)
	return err
}

func (r *Repository) ListPipelines(ctx context.Context, customerID string, status string, limit, offset int64) ([]Pipeline, int64, error) {
	filter := bson.M{}
	if customerID != "" {
		filter["customerId"] = customerID
	}
	if status != "" {
		filter["status"] = status
	}

	total, err := r.db.Pipelines.CountDocuments(ctx, filter)
	if err != nil {
		return nil, 0, err
	}

	opts := options.Find().
		SetSort(bson.D{{Key: "createdAt", Value: -1}}).
		SetLimit(limit).
		SetSkip(offset)

	cursor, err := r.db.Pipelines.Find(ctx, filter, opts)
	if err != nil {
		return nil, 0, err
	}

	var pipelines []Pipeline
	if err := cursor.All(ctx, &pipelines); err != nil {
		return nil, 0, err
	}
	return pipelines, total, nil
}

// ── Stages ──

func (r *Repository) CreateStage(ctx context.Context, s *Stage) error {
	res, err := r.db.Stages.InsertOne(ctx, s)
	if err != nil {
		return err
	}
	s.ID = res.InsertedID.(primitive.ObjectID)
	return nil
}

func (r *Repository) UpdateStage(ctx context.Context, stageID primitive.ObjectID, update bson.M) error {
	_, err := r.db.Stages.UpdateOne(ctx,
		bson.M{"_id": stageID},
		bson.M{"$set": update},
	)
	return err
}

func (r *Repository) GetStagesByCorrelation(ctx context.Context, correlationID string) ([]Stage, error) {
	cursor, err := r.db.Stages.Find(ctx,
		bson.M{"correlationId": correlationID},
		options.Find().SetSort(bson.D{{Key: "stageIndex", Value: 1}}),
	)
	if err != nil {
		return nil, err
	}
	var stages []Stage
	if err := cursor.All(ctx, &stages); err != nil {
		return nil, err
	}
	return stages, nil
}

// ── Events ──

func (r *Repository) InsertEvents(ctx context.Context, events []interface{}) error {
	if len(events) == 0 {
		return nil
	}
	_, err := r.db.Events.InsertMany(ctx, events)
	return err
}

func (r *Repository) InsertEvent(ctx context.Context, e *Event) error {
	res, err := r.db.Events.InsertOne(ctx, e)
	if err != nil {
		return err
	}
	e.ID = res.InsertedID.(primitive.ObjectID)
	return nil
}

func (r *Repository) GetEventsSince(ctx context.Context, correlationID string, afterSeq int64) ([]Event, error) {
	filter := bson.M{
		"correlationId":  correlationID,
		"sequenceNumber": bson.M{"$gt": afterSeq},
	}
	cursor, err := r.db.Events.Find(ctx, filter,
		options.Find().SetSort(bson.D{{Key: "sequenceNumber", Value: 1}}),
	)
	if err != nil {
		return nil, err
	}
	var events []Event
	if err := cursor.All(ctx, &events); err != nil {
		return nil, err
	}
	return events, nil
}

func (r *Repository) GetAllEvents(ctx context.Context, correlationID string) ([]Event, error) {
	return r.GetEventsSince(ctx, correlationID, -1)
}

// ── Agent Outputs ──

func (r *Repository) SaveAgentOutput(ctx context.Context, ao *AgentOutput) error {
	ao.SavedAt = time.Now()
	res, err := r.db.AgentOutputs.InsertOne(ctx, ao)
	if err != nil {
		return err
	}
	ao.ID = res.InsertedID.(primitive.ObjectID)
	return nil
}

// ── Agents ──

func (r *Repository) ListAgents(ctx context.Context) ([]AgentConfig, error) {
	cursor, err := r.db.Agents.Find(ctx, bson.M{}, options.Find().SetSort(bson.D{{Key: "order", Value: 1}}))
	if err != nil {
		return nil, err
	}
	var agents []AgentConfig
	if err := cursor.All(ctx, &agents); err != nil {
		return nil, err
	}
	return agents, nil
}

func (r *Repository) GetAgent(ctx context.Context, agentID string) (*AgentConfig, error) {
	var a AgentConfig
	err := r.db.Agents.FindOne(ctx, bson.M{"agentId": agentID}).Decode(&a)
	if err != nil {
		return nil, err
	}
	return &a, nil
}

func (r *Repository) UpsertAgent(ctx context.Context, a *AgentConfig) error {
	now := time.Now()
	a.UpdatedAt = now
	filter := bson.M{"agentId": a.AgentID}
	update := bson.M{
		"$set": bson.M{
			"agentId":     a.AgentID,
			"role":        a.Role,
			"model":       a.Model,
			"description": a.Description,
			"required":    a.Required,
			"enabled":     a.Enabled,
			"order":       a.Order,
			"tierAccess":  a.TierAccess,
			"updatedAt":   now,
		},
		"$setOnInsert": bson.M{"createdAt": now},
	}
	opts := options.Update().SetUpsert(true)
	_, err := r.db.Agents.UpdateOne(ctx, filter, update, opts)
	return err
}

func (r *Repository) UpdateAgent(ctx context.Context, agentID string, update bson.M) error {
	update["updatedAt"] = time.Now()
	_, err := r.db.Agents.UpdateOne(ctx,
		bson.M{"agentId": agentID},
		bson.M{"$set": update},
	)
	return err
}

func (r *Repository) CountAgents(ctx context.Context) (int64, error) {
	return r.db.Agents.CountDocuments(ctx, bson.M{})
}

// ── Stats ──

// GetLastSequenceNumber returns the highest sequence number stored for a pipeline.
// Used on resume to continue the counter so frontend deduplication doesn't drop events.
func (r *Repository) GetLastSequenceNumber(ctx context.Context, correlationID string) int64 {
	pipeline := mongo.Pipeline{
		{{Key: "$match", Value: bson.M{"correlationId": correlationID}}},
		{{Key: "$group", Value: bson.M{"_id": nil, "maxSeq": bson.M{"$max": "$sequenceNumber"}}}},
	}
	cursor, err := r.db.Events.Aggregate(ctx, pipeline)
	if err != nil {
		return 0
	}
	var results []struct {
		MaxSeq int64 `bson:"maxSeq"`
	}
	if err := cursor.All(ctx, &results); err != nil || len(results) == 0 {
		return 0
	}
	return results[0].MaxSeq
}

func (r *Repository) IncrementPipelineCost(ctx context.Context, correlationID string, cost float64, totalTokens, inputTokens, outputTokens int) error {
	_, err := r.db.Pipelines.UpdateOne(ctx,
		bson.M{"correlationId": correlationID},
		bson.M{
			"$inc": bson.M{
				"totalCost":    cost,
				"totalTokens":  totalTokens,
				"inputTokens":  inputTokens,
				"outputTokens": outputTokens,
			},
			"$set": bson.M{"updatedAt": time.Now()},
		},
	)
	return err
}

func (r *Repository) AppendContextNote(ctx context.Context, correlationID, note string) error {
	_, err := r.db.Pipelines.UpdateOne(ctx,
		bson.M{"correlationId": correlationID},
		bson.M{"$push": bson.M{"contextNotes": note}, "$set": bson.M{"updatedAt": time.Now()}},
	)
	return err
}

func (r *Repository) CountPipelinesByStatus(ctx context.Context, customerID string) (map[string]int64, error) {
	matchStage := bson.M{}
	if customerID != "" {
		matchStage["customerId"] = customerID
	}
	pipeline := mongo.Pipeline{
		{{Key: "$match", Value: matchStage}},
		{{Key: "$group", Value: bson.M{"_id": "$status", "count": bson.M{"$sum": 1}}}},
	}
	cursor, err := r.db.Pipelines.Aggregate(ctx, pipeline)
	if err != nil {
		return nil, err
	}
	var results []struct {
		Status string `bson:"_id"`
		Count  int64  `bson:"count"`
	}
	if err := cursor.All(ctx, &results); err != nil {
		return nil, err
	}
	stats := map[string]int64{"running": 0, "paused": 0, "done": 0, "error": 0, "queued": 0}
	for _, res := range results {
		stats[res.Status] = res.Count
	}
	return stats, nil
}

func (r *Repository) CountCompletedToday(ctx context.Context, customerID string) (int64, error) {
	now := time.Now()
	startOfDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	filter := bson.M{
		"status":      "done",
		"completedAt": bson.M{"$gte": startOfDay},
	}
	if customerID != "" {
		filter["customerId"] = customerID
	}
	return r.db.Pipelines.CountDocuments(ctx, filter)
}
