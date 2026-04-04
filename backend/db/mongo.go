package db

import (
	"context"
	"log"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type MongoDB struct {
	Client         *mongo.Client
	DB             *mongo.Database
	Customers      *mongo.Collection
	Correlations   *mongo.Collection
	Pipelines      *mongo.Collection
	Stages         *mongo.Collection
	Events         *mongo.Collection
	AgentOutputs   *mongo.Collection
	Agents         *mongo.Collection
}

func Connect(uri, dbName string) (*MongoDB, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongo.Connect(ctx, options.Client().ApplyURI(uri))
	if err != nil {
		return nil, err
	}

	if err := client.Ping(ctx, nil); err != nil {
		return nil, err
	}

	db := client.Database(dbName)

	mdb := &MongoDB{
		Client:       client,
		DB:           db,
		Customers:    db.Collection("customers"),
		Correlations: db.Collection("correlations"),
		Pipelines:    db.Collection("pipelines"),
		Stages:       db.Collection("stages"),
		Events:       db.Collection("events"),
		AgentOutputs: db.Collection("agent_outputs"),
		Agents:       db.Collection("agents"),
	}

	mdb.createIndexes()

	log.Printf("Connected to MongoDB: %s/%s", uri, dbName)
	return mdb, nil
}

func (m *MongoDB) createIndexes() {
	ctx := context.Background()

	// Correlations indexes
	m.Correlations.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "correlationId", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "customerId", Value: 1}}},
		{Keys: bson.D{{Key: "status", Value: 1}}},
		{Keys: bson.D{{Key: "createdAt", Value: -1}}},
	})

	// Pipelines indexes
	m.Pipelines.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "correlationId", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "customerId", Value: 1}}},
		{Keys: bson.D{{Key: "status", Value: 1}}},
		{Keys: bson.D{{Key: "createdAt", Value: -1}}},
	})

	// Stages indexes
	m.Stages.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "correlationId", Value: 1}}},
		{Keys: bson.D{{Key: "pipelineId", Value: 1}}},
		{Keys: bson.D{{Key: "stageIndex", Value: 1}}},
		{Keys: bson.D{{Key: "status", Value: 1}}},
	})

	// Events indexes
	m.Events.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "correlationId", Value: 1}, {Key: "sequenceNumber", Value: 1}}},
		{Keys: bson.D{{Key: "correlationId", Value: 1}, {Key: "stageIndex", Value: 1}}},
		{
			Keys:    bson.D{{Key: "timestamp", Value: 1}},
			Options: options.Index().SetExpireAfterSeconds(30 * 24 * 60 * 60), // 30 days TTL
		},
	})

	// Customers indexes
	m.Customers.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "customerId", Value: 1}}, Options: options.Index().SetUnique(true)},
	})

	// Agents indexes
	m.Agents.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "agentId", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "order", Value: 1}}},
	})

	log.Println("MongoDB indexes created")
}

func (m *MongoDB) Disconnect() {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	m.Client.Disconnect(ctx)
}
