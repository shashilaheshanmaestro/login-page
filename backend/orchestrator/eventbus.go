package orchestrator

import (
	"context"
	"log"
	"sync"
	"time"

	"opencode-sdlc/db"
)

type EventBus struct {
	subscribers sync.Map // correlationId → []*Subscriber
	repo        *db.Repository
	eventBuffer []interface{}
	bufferMu    sync.Mutex
	flushTicker *time.Ticker
	batchSize   int
}

type Subscriber struct {
	Ch   chan db.Event
	done chan struct{}
}

func NewEventBus(repo *db.Repository, batchSize int, flushMs int) *EventBus {
	eb := &EventBus{
		repo:        repo,
		eventBuffer: make([]interface{}, 0, batchSize),
		batchSize:   batchSize,
		flushTicker: time.NewTicker(time.Duration(flushMs) * time.Millisecond),
	}
	go eb.flushLoop()
	return eb
}

func (eb *EventBus) flushLoop() {
	for range eb.flushTicker.C {
		eb.flush()
	}
}

func (eb *EventBus) flush() {
	eb.bufferMu.Lock()
	if len(eb.eventBuffer) == 0 {
		eb.bufferMu.Unlock()
		return
	}
	batch := eb.eventBuffer
	eb.eventBuffer = make([]interface{}, 0, eb.batchSize)
	eb.bufferMu.Unlock()

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := eb.repo.InsertEvents(ctx, batch); err != nil {
		log.Printf("ERROR: failed to flush events to MongoDB: %v", err)
	}
}

func (eb *EventBus) Subscribe(correlationID string) (*Subscriber, func()) {
	sub := &Subscriber{
		Ch:   make(chan db.Event, 1024),
		done: make(chan struct{}),
	}

	actual, _ := eb.subscribers.LoadOrStore(correlationID, &sync.Map{})
	subMap := actual.(*sync.Map)
	subMap.Store(sub, true)

	unsubscribe := func() {
		subMap.Delete(sub)
		close(sub.done)
	}

	return sub, unsubscribe
}

func (eb *EventBus) Publish(correlationID string, event db.Event) {
	// Buffer for async MongoDB write
	eb.bufferMu.Lock()
	eb.eventBuffer = append(eb.eventBuffer, event)
	if len(eb.eventBuffer) >= eb.batchSize {
		batch := eb.eventBuffer
		eb.eventBuffer = make([]interface{}, 0, eb.batchSize)
		eb.bufferMu.Unlock()

		go func() {
			ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
			defer cancel()
			if err := eb.repo.InsertEvents(ctx, batch); err != nil {
				log.Printf("ERROR: failed to write event batch: %v", err)
			}
		}()
	} else {
		eb.bufferMu.Unlock()
	}

	// Fan out to WebSocket subscribers
	if actual, ok := eb.subscribers.Load(correlationID); ok {
		subMap := actual.(*sync.Map)
		subMap.Range(func(key, _ interface{}) bool {
			sub := key.(*Subscriber)
			select {
			case sub.Ch <- event:
			default:
				// subscriber too slow, drop event
				log.Printf("WARN: dropping event for slow subscriber on %s", correlationID)
			}
			return true
		})
	}
}

func (eb *EventBus) Stop() {
	eb.flushTicker.Stop()
	eb.flush()
}
