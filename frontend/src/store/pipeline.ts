import { create } from 'zustand'
import type { PipelineEvent, PipelineStatus, StageInfo } from '../types'

interface PipelineState {
  status: PipelineStatus
  stages: StageInfo[]
  events: PipelineEvent[]
  // Use a plain object instead of Map for React-friendly immutability
  stageEvents: Record<number, PipelineEvent[]>
  lastSeq: number
  totalDurationMs?: number
  githubPrUrl?: string
}

interface PipelineStore {
  pipelines: Record<string, PipelineState>

  initPipeline: (correlationId: string, stages: StageInfo[], polledStatus?: PipelineStatus) => void
  processEvent: (correlationId: string, event: PipelineEvent) => void
  getState: (correlationId: string) => PipelineState | undefined
}

export const usePipelineStore = create<PipelineStore>((set, get) => ({
  pipelines: {},

  initPipeline: (correlationId, stages, polledStatus) => {
    const existing = get().pipelines[correlationId]
    // Use WebSocket-derived status when available (lastSeq > 0 means live events received).
    // Fall back to polledStatus on first load (no WebSocket events yet).
    const status: PipelineStatus =
      existing && existing.lastSeq > 0
        ? existing.status
        : (polledStatus ?? existing?.status ?? 'running')
    set({
      pipelines: {
        ...get().pipelines,
        [correlationId]: {
          status,
          stages,
          events: existing?.events ?? [],
          stageEvents: existing?.stageEvents ?? {},
          lastSeq: existing?.lastSeq ?? 0,
          totalDurationMs: existing?.totalDurationMs,
          githubPrUrl: existing?.githubPrUrl,
        },
      },
    })
  },

  processEvent: (correlationId, event) => {
    const prev = get().pipelines[correlationId] || {
      status: 'running' as PipelineStatus,
      stages: [],
      events: [],
      stageEvents: {} as Record<number, PipelineEvent[]>,
      lastSeq: 0,
    }

    // Deduplicate
    if (event.sequenceNumber <= prev.lastSeq) return

    // New events array
    const events = [...prev.events, event]

    // New stageEvents object (immutable update)
    let stageEvents = prev.stageEvents
    if (event.stageIndex !== undefined) {
      const existing = prev.stageEvents[event.stageIndex] || []
      stageEvents = {
        ...prev.stageEvents,
        [event.stageIndex]: [...existing, event],
      }
    }

    // Update stages
    let stages = prev.stages
    switch (event.eventType) {
      case 'stage_start': {
        stages = stages.map((s) =>
          s.index === event.stageIndex ? { ...s, status: 'running' as const } : s
        )
        break
      }
      case 'stage_done': {
        stages = stages.map((s) =>
          s.index === event.stageIndex
            ? {
                ...s,
                status: (event.message?.includes('error') ? 'error' : 'completed') as 'error' | 'completed',
                durationMs: event.durationMs,
              }
            : s
        )
        break
      }
    }

    // Update status
    let status = prev.status
    let totalDurationMs = prev.totalDurationMs
    let githubPrUrl = prev.githubPrUrl
    switch (event.eventType) {
      case 'pipeline_paused':
        status = 'paused'
        break
      case 'pipeline_resumed':
        status = 'running'
        break
      case 'pipeline_done':
        status = 'done'
        totalDurationMs = event.totalDurationMs
        githubPrUrl = event.githubPrUrl
        break
      case 'pipeline_error':
        status = 'error'
        break
    }

    set({
      pipelines: {
        ...get().pipelines,
        [correlationId]: {
          status,
          stages,
          events,
          stageEvents,
          lastSeq: event.sequenceNumber,
          totalDurationMs,
          githubPrUrl,
        },
      },
    })
  },

  getState: (correlationId) => get().pipelines[correlationId],
}))
