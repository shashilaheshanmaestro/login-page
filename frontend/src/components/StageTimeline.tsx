import { motion } from 'framer-motion'
import { Check, Loader2, Circle, AlertCircle, Pause } from 'lucide-react'
import type { StageInfo } from '../types'
import { formatDuration } from '../lib/utils'

const agentIcons: Record<string, string> = {
  requirements: '📋',
  architect: '🏗️',
  'task-breakdown': '📊',
  coding: '💻',
  debugger: '🔍',
  testing: '🧪',
  security: '🛡️',
  'code-review': '👀',
  docs: '📝',
  github: '🐙',
  deploy: '🚀',
}

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Circle className="w-4 h-4 text-text-muted" />,
  running: <Loader2 className="w-4 h-4 text-accent-green animate-spin" />,
  completed: <Check className="w-4 h-4 text-accent-green" />,
  error: <AlertCircle className="w-4 h-4 text-accent-red" />,
  paused: <Pause className="w-4 h-4 text-accent-amber" />,
}

export default function StageTimeline({
  stages,
  activeStage,
  onStageClick,
}: {
  stages: StageInfo[]
  activeStage: number
  onStageClick: (index: number) => void
}) {
  return (
    <div className="space-y-1">
      {stages.map((stage, i) => {
        const isActive = activeStage === i
        const icon = agentIcons[stage.agent] || '⚡'

        return (
          <motion.button
            key={stage.index}
            layoutId={`stage-${stage.index}`}
            onClick={() => onStageClick(i)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-all ${
              isActive
                ? 'bg-accent-indigo/10 border border-accent-indigo/30'
                : 'hover:bg-bg-tertiary border border-transparent'
            }`}
          >
            {/* Stage indicator line */}
            <div className="flex flex-col items-center gap-1">
              {statusIcons[stage.status]}
              {i < stages.length - 1 && (
                <div
                  className={`w-px h-4 ${
                    stage.status === 'completed'
                      ? 'bg-accent-green/30'
                      : 'bg-border'
                  }`}
                />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm">{icon}</span>
                <span
                  className={`text-sm font-medium truncate ${
                    stage.status === 'running'
                      ? 'text-accent-green'
                      : stage.status === 'completed'
                        ? 'text-text-primary'
                        : stage.status === 'error'
                          ? 'text-accent-red'
                          : 'text-text-muted'
                  }`}
                >
                  {stage.name}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] font-mono text-text-muted">
                  {stage.agent}
                </span>
                {stage.durationMs != null && (
                  <span className="text-[10px] text-text-muted">
                    {formatDuration(stage.durationMs)}
                  </span>
                )}
              </div>
            </div>

            {/* Running indicator */}
            {stage.status === 'running' && (
              <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse-glow" />
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
