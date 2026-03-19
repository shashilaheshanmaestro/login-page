import { create } from 'zustand'
import type { PipelineEvent, PipelineStatus, StageInfo } from '../types'

interface PipelineState {
  status: PipelineStatus
  stages: StageInfo[]
  events: PipelineEvent[]
  stageEvents: Map<number, PipelineEvent[]>
  lastSeq: number
  totalDurationMs?: number
  githubPrUrl?: string
}

interface PipelineStore {
  pipelines: Map<string, PipelineState>
  activeCorrelationId: string | null

  setActiveCorrelation: (id: string | null) => void
  initPipeline: (correlationId: string, stages: StageInfo[]) => void
  processEvent: (correlationId: string, event: PipelineEvent) => void
  getState: (correlationId: string) => PipelineState | undefined

  notifications: Notification[]
  addNotification: (n: Notification) => void
  dismissNotification: (id: string) => void
}

interface Notification {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
  timestamp: number
}

export const usePipelineStore = create<PipelineStore>((set, get) => ({
  pipelines: new Map(),
  activeCorrelationId: null,
  notifications: [],

  setActiveCorrelation: (id) => set({ activeCorrelationId: id }),

  initPipeline: (correlationId, stages) => {
    const pipelines = new Map(get().pipelines)
    const existing = pipelines.get(correlationId)
    // Merge: keep existing events/stageEvents but always update stages from API
    pipelines.set(correlationId, {
      status: existing?.status ?? 'running',
      stages,
      events: existing?.events ?? [],
      stageEvents: existing?.stageEvents ?? new Map(),
      lastSeq: existing?.lastSeq ?? 0,
      totalDurationMs: existing?.totalDurationMs,
      githubPrUrl: existing?.githubPrUrl,
    })
    set({ pipelines })
  },

  processEvent: (correlationId, event) => {
    const pipelines = new Map(get().pipelines)
    const state = pipelines.get(correlationId) || {
      status: 'running' as PipelineStatus,
      stages: [],
      events: [],
      stageEvents: new Map<number, PipelineEvent[]>(),
      lastSeq: 0,
    }

    // Deduplicate by sequenceNumber
    if (event.sequenceNumber <= state.lastSeq) {
      return // Already processed
    }

    // Update lastSeq
    state.lastSeq = event.sequenceNumber

    // Add event to general list
    state.events = [...state.events, event]

    // Route to stage-specific events
    if (event.stageIndex !== undefined) {
      const stageEvts = state.stageEvents.get(event.stageIndex) || []
      state.stageEvents.set(event.stageIndex, [...stageEvts, event])
    }

    // Process event type
    switch (event.eventType) {
      case 'stage_start': {
        const stages = [...state.stages]
        const idx = stages.findIndex((s) => s.index === event.stageIndex)
        if (idx >= 0) {
          stages[idx] = { ...stages[idx], status: 'running' }
        }
        state.stages = stages
        break
      }
      case 'stage_done': {
        const stages = [...state.stages]
        const idx = stages.findIndex((s) => s.index === event.stageIndex)
        if (idx >= 0) {
          stages[idx] = {
            ...stages[idx],
            status: event.message?.includes('failed') ? 'error' : 'completed',
            durationMs: event.durationMs,
          }
        }
        state.stages = stages
        break
      }
      case 'pipeline_paused':
        state.status = 'paused'
        break
      case 'pipeline_resumed':
        state.status = 'running'
        break
      case 'pipeline_done':
        state.status = 'done'
        state.totalDurationMs = event.totalDurationMs
        state.githubPrUrl = event.githubPrUrl
        break
      case 'pipeline_error':
        state.status = 'error'
        break
    }

    pipelines.set(correlationId, { ...state })
    set({ pipelines })
  },

  getState: (correlationId) => get().pipelines.get(correlationId),

  addNotification: (n) =>
    set((s) => ({ notifications: [...s.notifications, n] })),
  dismissNotification: (id) =>
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
    })),
}))
