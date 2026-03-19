import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  CheckCircle2,
  Bot,
  Plus,
  ArrowUpRight,
  Pause,
  Play,
} from 'lucide-react'
import { listPipelines, getPipelineStats } from '../lib/api'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import CorrelationId from '../components/CorrelationId'
import TierBadge from '../components/TierBadge'
import NewPipelineSlideOver from '../components/NewPipelineSlideOver'
import { formatRelativeTime } from '../lib/utils'
import { pausePipeline, resumePipeline } from '../lib/api'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const navigate = useNavigate()
  const [slideOverOpen, setSlideOverOpen] = useState(false)

  const { data: stats } = useQuery({
    queryKey: ['pipeline-stats'],
    queryFn: () => getPipelineStats(),
    refetchInterval: 3000,
  })

  const { data: pipelinesData, refetch } = useQuery({
    queryKey: ['pipelines'],
    queryFn: () => listPipelines({ limit: 20 }),
    refetchInterval: 3000,
  })

  const handlePause = async (correlationId: string) => {
    try {
      await pausePipeline(correlationId)
      toast.success('Pipeline pausing...')
      refetch()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to pause')
    }
  }

  const handleResume = async (correlationId: string) => {
    try {
      await resumePipeline(correlationId)
      toast.success('Pipeline resuming...')
      refetch()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to resume')
    }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Monitor and manage your AI coding pipelines
          </p>
        </div>
        <button
          onClick={() => setSlideOverOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Pipeline
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Active Pipelines"
          value={stats?.active ?? 0}
          icon={Activity}
          color="text-accent-green"
        />
        <StatCard
          label="Completed Today"
          value={stats?.completedToday ?? 0}
          icon={CheckCircle2}
          color="text-accent-indigo"
        />
        <StatCard
          label="Total Agents"
          value={9}
          icon={Bot}
          color="text-accent-blue"
        />
        <StatCard
          label="Errors"
          value={stats?.errors ?? 0}
          icon={Activity}
          color="text-accent-red"
        />
      </div>

      {/* Pipelines Table */}
      <div className="rounded-xl border border-border bg-bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-primary">
            Recent Pipelines
          </h2>
          <span className="text-xs text-text-muted">
            {pipelinesData?.total ?? 0} total
          </span>
        </div>

        <div className="divide-y divide-border">
          {(!pipelinesData?.pipelines || pipelinesData.pipelines.length === 0) && (
            <div className="px-5 py-12 text-center text-text-muted text-sm">
              No pipelines yet. Start one to see it here.
            </div>
          )}

          {pipelinesData?.pipelines?.map((p, i) => (
            <motion.div
              key={p.correlationId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center gap-4 px-5 py-4 hover:bg-bg-tertiary/50 transition-colors group"
            >
              {/* Correlation ID */}
              <div className="w-48">
                <CorrelationId id={p.correlationId} truncate />
              </div>

              {/* Pipeline Type */}
              <div className="w-32">
                <span className="text-xs font-mono text-text-secondary bg-bg-tertiary px-2 py-1 rounded">
                  {p.pipelineTemplate}
                </span>
              </div>

              {/* Customer + Tier */}
              <div className="w-32 flex items-center gap-2">
                <span className="text-xs text-text-secondary truncate">
                  {p.customerId}
                </span>
                <TierBadge tier={p.tier} />
              </div>

              {/* Status */}
              <div className="w-28">
                <StatusBadge status={p.status} />
              </div>

              {/* Stage Progress */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${
                        p.status === 'error'
                          ? 'bg-accent-red'
                          : p.status === 'done'
                            ? 'bg-accent-indigo'
                            : 'bg-accent-green'
                      }`}
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(p.currentStageIndex / p.totalStages) * 100}%`,
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-text-muted">
                    {p.currentStageIndex}/{p.totalStages}
                  </span>
                </div>
              </div>

              {/* Time */}
              <div className="w-20 text-right">
                <span className="text-xs text-text-muted">
                  {formatRelativeTime(p.createdAt)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {p.status === 'running' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handlePause(p.correlationId)
                    }}
                    className="p-1.5 rounded-md hover:bg-accent-amber/10 text-text-muted hover:text-accent-amber transition-colors"
                    title="Pause"
                  >
                    <Pause className="w-3.5 h-3.5" />
                  </button>
                )}
                {p.status === 'paused' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleResume(p.correlationId)
                    }}
                    className="p-1.5 rounded-md hover:bg-accent-green/10 text-text-muted hover:text-accent-green transition-colors"
                    title="Resume"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => navigate(`/pipeline/${p.correlationId}`)}
                  className="p-1.5 rounded-md hover:bg-accent-indigo/10 text-text-muted hover:text-accent-indigo transition-colors"
                  title="View"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <NewPipelineSlideOver
        open={slideOverOpen}
        onClose={() => setSlideOverOpen(false)}
      />
    </div>
  )
}
