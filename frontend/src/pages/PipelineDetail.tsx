import { useState, useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Pause, Play, GitBranch, Clock, ExternalLink, Share2,
  MessageSquarePlus, X, Send, Loader2, Coins, FolderOpen,
} from 'lucide-react'
import { getPipelineStatus, pausePipeline, resumePipeline, addContextNote } from '../lib/api'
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
  const [showContextPanel, setShowContextPanel] = useState(false)
  const [contextNote, setContextNote] = useState('')
  const [submittingContext, setSubmittingContext] = useState(false)

  const queryClient = useQueryClient()
  const { data: statusData, refetch: refetchStatus } = useQuery({
    queryKey: ['pipeline-status', correlationId],
    queryFn: () => getPipelineStatus(correlationId!),
    enabled: !!correlationId,
    refetchInterval: 5000,
  })

  const initPipeline = usePipelineStore((s) => s.initPipeline)
  const storeState = usePipelineStore((s) =>
    correlationId ? s.getState(correlationId) : undefined
  )

  useEffect(() => {
    if (statusData && correlationId) {
      initPipeline(correlationId, statusData.stages, statusData.status as PStatus)
    }
  }, [statusData, correlationId, initPipeline])

  usePipelineStream(correlationId ?? null)

  useEffect(() => {
    if (!statusData) return
    const start = new Date(statusData.createdAt).getTime()
    const status = storeState?.status ?? statusData.status
    if (status === 'running') {
      const interval = setInterval(() => setElapsed(Date.now() - start), 1000)
      return () => clearInterval(interval)
    } else {
      setElapsed(Date.now() - start)
    }
  }, [statusData, storeState?.status])

  const stages = useMemo(
    () => storeState?.stages ?? statusData?.stages ?? [],
    [storeState?.stages, statusData?.stages]
  )

  const status: PStatus =
    (storeState?.status as PStatus) ?? (statusData?.status as PStatus) ?? 'queued'

  const activeEvents = storeState?.stageEvents[activeTab] ?? []

  useEffect(() => {
    const running = stages.findIndex((s) => s.status === 'running')
    if (running >= 0) setActiveTab(running)
  }, [stages])

  const startedStages = stages.filter((s) => s.status !== 'pending')

  const usage = statusData?.usage
  const formattedCost = usage?.totalCost
    ? `$${usage.totalCost.toFixed(4)}`
    : null

  const handleAddContext = async () => {
    if (!contextNote.trim() || !correlationId) return
    setSubmittingContext(true)
    try {
      await addContextNote(correlationId, contextNote.trim())
      setContextNote('')
      setShowContextPanel(false)
      toast.success('Context added — active from next stage')
      refetchStatus()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add context')
    } finally {
      setSubmittingContext(false)
    }
  }

  if (!correlationId) return null

  const canAddContext = status === 'running' || status === 'paused'

  return (
    <div className="h-full flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-bg-secondary/80 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <CorrelationId id={correlationId} />
          <StatusBadge status={status} />
          <div className="flex items-center gap-1.5 text-text-muted">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs font-mono">{formatDuration(elapsed)}</span>
          </div>
          {statusData?.isExistingProject && (
            <div className="flex items-center gap-1 text-xs text-text-muted">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Existing project</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Add context button — visible when running or paused */}
          {canAddContext && (
            <button
              onClick={() => setShowContextPanel((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                showContextPanel
                  ? 'border-accent-indigo/50 bg-accent-indigo/10 text-accent-indigo'
                  : 'border-border text-text-secondary hover:border-accent-indigo/40 hover:text-accent-indigo'
              }`}
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              Add Context
            </button>
          )}

          {status === 'running' && (
            <button
              onClick={async () => {
                try {
                  await pausePipeline(correlationId)
                  toast.success('Pausing...')
                  setTimeout(() => queryClient.invalidateQueries({ queryKey: ['pipeline-status', correlationId] }), 800)
                } catch (err) { toast.error(err instanceof Error ? err.message : 'Failed') }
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
                  setTimeout(() => queryClient.invalidateQueries({ queryKey: ['pipeline-status', correlationId] }), 800)
                } catch (err) { toast.error(err instanceof Error ? err.message : 'Failed') }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-accent-green/30 text-accent-green text-xs font-medium hover:bg-accent-green/10 transition-colors"
            >
              <Play className="w-3 h-3" />
              Resume
            </button>
          )}
          <button
            onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied') }}
            className="p-2 rounded-lg hover:bg-bg-tertiary text-text-muted hover:text-text-primary transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add Context Panel */}
      <AnimatePresence>
        {showContextPanel && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-accent-indigo/20 bg-accent-indigo/5"
          >
            <div className="px-6 py-3 flex gap-3 items-start">
              <div className="flex-1">
                <p className="text-xs text-text-secondary mb-2">
                  Add instructions or clarifications — they'll be injected into every subsequent stage prompt.
                </p>
                <textarea
                  value={contextNote}
                  onChange={(e) => setContextNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAddContext()
                  }}
                  rows={2}
                  placeholder="e.g. Use TypeScript strict mode, prefer functional components, target Node 20..."
                  className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border text-text-primary text-sm font-mono focus:outline-none focus:border-accent-indigo transition-colors placeholder:text-text-muted resize-none"
                  autoFocus
                />
              </div>
              <div className="flex gap-2 pt-6">
                <button
                  onClick={handleAddContext}
                  disabled={!contextNote.trim() || submittingContext}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent-indigo text-white text-xs font-medium hover:bg-accent-indigo/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submittingContext ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Add
                </button>
                <button
                  onClick={() => { setShowContextPanel(false); setContextNote('') }}
                  className="p-2 rounded-lg hover:bg-bg-tertiary text-text-muted transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Stage Timeline */}
        <div className="w-72 flex-shrink-0 border-r border-border bg-bg-secondary/50 overflow-y-auto p-4">
          <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4 px-3">Stages</h3>
          <StageTimeline stages={stages} activeStage={activeTab} onStageClick={setActiveTab} />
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
                {stage.status === 'running' && <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />}
                {stage.status === 'completed' && <span className="w-1.5 h-1.5 rounded-full bg-accent-indigo" />}
                {stage.status === 'error' && <span className="w-1.5 h-1.5 rounded-full bg-accent-red" />}
                {stage.agent}
                {activeTab === stage.index && (
                  <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-px bg-accent-indigo" />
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
                <span className="font-mono">{statusData.pipeline}</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {/* Token / cost usage */}
              {usage && usage.totalTokens > 0 && (
                <span className="flex items-center gap-1.5 font-mono">
                  <Coins className="w-3 h-3" />
                  {usage.totalTokens.toLocaleString()} tokens
                  {formattedCost && <span className="text-accent-green">{formattedCost}</span>}
                </span>
              )}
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
              <span className="font-mono">{storeState?.events.length ?? 0} events</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
