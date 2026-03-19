import { useState, useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Pause,
  Play,
  GitBranch,
  Clock,
  ExternalLink,
  Share2,
} from 'lucide-react'
import { getPipelineStatus, pausePipeline, resumePipeline } from '../lib/api'
import { usePipelineStream } from '../hooks/usePipelineStream'
import { usePipelineStore } from '../store/pipeline'
import StageTimeline from '../components/StageTimeline'
import AgentTerminal from '../components/AgentTerminal'
import StatusBadge from '../components/StatusBadge'
import CorrelationId from '../components/CorrelationId'
import { formatDuration } from '../lib/utils'
import toast from 'react-hot-toast'
import type { PipelineStatus as PStatus } from '../types'

export default function PipelineDetail() {
  const { correlationId } = useParams<{ correlationId: string }>()
  const [activeTab, setActiveTab] = useState(0)
  const [elapsed, setElapsed] = useState(0)

  // Fetch initial status
  const { data: statusData } = useQuery({
    queryKey: ['pipeline-status', correlationId],
    queryFn: () => getPipelineStatus(correlationId!),
    enabled: !!correlationId,
    refetchInterval: 5000,
  })

  // Initialize store from API data
  const initPipeline = usePipelineStore((s) => s.initPipeline)
  const storeState = usePipelineStore((s) =>
    correlationId ? s.getState(correlationId) : undefined
  )

  useEffect(() => {
    if (statusData && correlationId) {
      initPipeline(correlationId, statusData.stages)
    }
  }, [statusData, correlationId, initPipeline])

  // Connect WebSocket
  usePipelineStream(correlationId ?? null)

  // Elapsed timer
  useEffect(() => {
    if (!statusData) return
    const start = new Date(statusData.createdAt).getTime()
    const status = storeState?.status ?? statusData.status

    if (status === 'running') {
      const interval = setInterval(() => {
        setElapsed(Date.now() - start)
      }, 1000)
      return () => clearInterval(interval)
    } else {
      setElapsed(Date.now() - start)
    }
  }, [statusData, storeState?.status])

  // Derive stages (prefer store, fallback to API)
  const stages = useMemo(
    () => storeState?.stages ?? statusData?.stages ?? [],
    [storeState?.stages, statusData?.stages]
  )

  const status: PStatus =
    (storeState?.status as PStatus) ??
    (statusData?.status as PStatus) ??
    'queued'

  // Get events for the active tab
  const activeEvents = useMemo(
    () => storeState?.stageEvents.get(activeTab) ?? [],
    [storeState?.stageEvents, activeTab]
  )

  // Auto-switch to running stage
  useEffect(() => {
    const running = stages.findIndex((s) => s.status === 'running')
    if (running >= 0) setActiveTab(running)
  }, [stages])

  // Find started stages for tabs
  const startedStages = stages.filter(
    (s) => s.status !== 'pending'
  )

  if (!correlationId) return null

  return (
    <div className="h-full flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-bg-secondary/80 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <CorrelationId id={correlationId} />
          <StatusBadge status={status} />
          <div className="flex items-center gap-1.5 text-text-muted">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs font-mono">
              {formatDuration(elapsed)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {status === 'running' && (
            <button
              onClick={async () => {
                try {
                  await pausePipeline(correlationId)
                  toast.success('Pausing...')
                } catch (err: unknown) {
                  toast.error(err instanceof Error ? err.message : 'Failed')
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-accent-amber/30 text-accent-amber text-xs font-medium hover:bg-accent-amber/10 transition-colors"
            >
              <Pause className="w-3 h-3" />
              Pause
            </button>
          )}
          {status === 'paused' && (
            <button
              onClick={async () => {
                try {
                  await resumePipeline(correlationId)
                  toast.success('Resuming...')
                } catch (err: unknown) {
                  toast.error(err instanceof Error ? err.message : 'Failed')
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-accent-green/30 text-accent-green text-xs font-medium hover:bg-accent-green/10 transition-colors"
            >
              <Play className="w-3 h-3" />
              Resume
            </button>
          )}
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href)
              toast.success('Link copied')
            }}
            className="p-2 rounded-lg hover:bg-bg-tertiary text-text-muted hover:text-text-primary transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Stage Timeline */}
        <div className="w-72 flex-shrink-0 border-r border-border bg-bg-secondary/50 overflow-y-auto p-4">
          <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4 px-3">
            Stages
          </h3>
          <StageTimeline
            stages={stages}
            activeStage={activeTab}
            onStageClick={setActiveTab}
          />
        </div>

        {/* Right: Terminal */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex items-center gap-1 px-4 pt-3 border-b border-border bg-bg-secondary/30 overflow-x-auto">
            {startedStages.map((stage) => (
              <button
                key={stage.index}
                onClick={() => setActiveTab(stage.index)}
                className={`relative flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-t-lg transition-colors whitespace-nowrap ${
                  activeTab === stage.index
                    ? 'bg-bg-primary text-text-primary border-x border-t border-border'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                {stage.status === 'running' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
                )}
                {stage.status === 'completed' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-indigo" />
                )}
                {stage.status === 'error' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-red" />
                )}
                {stage.agent}
                {activeTab === stage.index && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-px bg-accent-indigo"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Terminal */}
          <div className="flex-1 bg-bg-primary overflow-hidden">
            {startedStages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-text-muted text-sm">
                Waiting for pipeline to start...
              </div>
            ) : (
              <AgentTerminal
                key={`term-${correlationId}-${activeTab}`}
                events={activeEvents}
                stageIndex={activeTab}
              />
            )}
          </div>

          {/* Bottom Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-bg-secondary/50 text-xs text-text-muted">
            <div className="flex items-center gap-4">
              {statusData?.gitBranch && (
                <span className="flex items-center gap-1.5">
                  <GitBranch className="w-3 h-3" />
                  <span className="font-mono">{statusData.gitBranch}</span>
                </span>
              )}
              {statusData?.pipeline && (
                <span className="font-mono text-text-muted">
                  {statusData.pipeline}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {storeState?.githubPrUrl && (
                <a
                  href={storeState.githubPrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-accent-indigo hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  View PR
                </a>
              )}
              <span className="font-mono">
                {storeState?.events.length ?? 0} events
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
