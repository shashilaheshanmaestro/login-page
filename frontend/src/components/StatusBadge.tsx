import type { PipelineStatus } from '../types'

const statusConfig: Record<
  PipelineStatus,
  { color: string; bg: string; dot: string; label: string }
> = {
  running: {
    color: 'text-accent-green',
    bg: 'bg-accent-green/10',
    dot: 'bg-accent-green animate-pulse-glow',
    label: 'Running',
  },
  paused: {
    color: 'text-accent-amber',
    bg: 'bg-accent-amber/10',
    dot: 'bg-accent-amber',
    label: 'Paused',
  },
  done: {
    color: 'text-accent-indigo',
    bg: 'bg-accent-indigo/10',
    dot: 'bg-accent-indigo',
    label: 'Completed',
  },
  error: {
    color: 'text-accent-red',
    bg: 'bg-accent-red/10',
    dot: 'bg-accent-red',
    label: 'Error',
  },
  queued: {
    color: 'text-text-secondary',
    bg: 'bg-bg-tertiary',
    dot: 'bg-text-secondary',
    label: 'Queued',
  },
}

export default function StatusBadge({ status }: { status: PipelineStatus }) {
  const cfg = statusConfig[status] || statusConfig.queued
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color} ${cfg.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}
