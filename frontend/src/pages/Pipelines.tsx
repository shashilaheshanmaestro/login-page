import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Plus,
  Search,
  Filter,
  ArrowUpRight,
} from 'lucide-react'
import { listPipelines } from '../lib/api'
import StatusBadge from '../components/StatusBadge'
import CorrelationId from '../components/CorrelationId'
import TierBadge from '../components/TierBadge'
import NewPipelineSlideOver from '../components/NewPipelineSlideOver'
import { formatRelativeTime } from '../lib/utils'

export default function Pipelines() {
  const navigate = useNavigate()
  const [slideOverOpen, setSlideOverOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [page, setPage] = useState(0)

  const { data } = useQuery({
    queryKey: ['pipelines-list', statusFilter, page],
    queryFn: () =>
      listPipelines({
        status: statusFilter || undefined,
        limit: 25,
        offset: page * 25,
      }),
    refetchInterval: 5000,
  })

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Pipelines
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            All pipeline runs across customers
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

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-card border border-border">
          <Filter className="w-3.5 h-3.5 text-text-muted" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(0)
            }}
            className="bg-transparent text-sm text-text-secondary outline-none"
          >
            <option value="">All statuses</option>
            <option value="running">Running</option>
            <option value="paused">Paused</option>
            <option value="done">Completed</option>
            <option value="error">Error</option>
          </select>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-card border border-border flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 text-text-muted" />
          <input
            type="text"
            placeholder="Search by correlation ID..."
            className="bg-transparent text-sm text-text-primary outline-none flex-1 placeholder:text-text-muted"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-bg-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border text-xs text-text-muted uppercase tracking-wider">
              <th className="text-left px-5 py-3 font-medium">Correlation ID</th>
              <th className="text-left px-5 py-3 font-medium">Pipeline</th>
              <th className="text-left px-5 py-3 font-medium">Customer</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-left px-5 py-3 font-medium">Progress</th>
              <th className="text-left px-5 py-3 font-medium">Created</th>
              <th className="text-left px-5 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data?.pipelines?.map((p, i) => (
              <motion.tr
                key={p.correlationId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
                onClick={() => navigate(`/pipeline/${p.correlationId}`)}
                className="hover:bg-bg-tertiary/50 cursor-pointer transition-colors group"
              >
                <td className="px-5 py-3.5">
                  <CorrelationId id={p.correlationId} truncate />
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-xs font-mono text-text-secondary bg-bg-tertiary px-2 py-1 rounded">
                    {p.pipelineTemplate}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-secondary">
                      {p.customerId}
                    </span>
                    <TierBadge tier={p.tier} />
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2 w-32">
                    <div className="flex-1 h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          p.status === 'error'
                            ? 'bg-accent-red'
                            : p.status === 'done'
                              ? 'bg-accent-indigo'
                              : 'bg-accent-green'
                        }`}
                        style={{
                          width: `${(p.currentStageIndex / p.totalStages) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-text-muted">
                      {p.currentStageIndex}/{p.totalStages}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs text-text-muted">
                  {formatRelativeTime(p.createdAt)}
                </td>
                <td className="px-5 py-3.5">
                  <ArrowUpRight className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {(!data?.pipelines || data.pipelines.length === 0) && (
          <div className="px-5 py-16 text-center text-text-muted text-sm">
            No pipelines found
          </div>
        )}
      </div>

      {/* Pagination */}
      {data && data.total > 25 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-text-muted">
            Showing {page * 25 + 1}–{Math.min((page + 1) * 25, data.total)} of{' '}
            {data.total}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="px-3 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:bg-bg-tertiary disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={(page + 1) * 25 >= data.total}
              className="px-3 py-1.5 rounded-lg text-xs text-text-secondary border border-border hover:bg-bg-tertiary disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <NewPipelineSlideOver
        open={slideOverOpen}
        onClose={() => setSlideOverOpen(false)}
      />
    </div>
  )
}
