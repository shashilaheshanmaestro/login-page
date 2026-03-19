import type { LucideIcon } from 'lucide-react'

export default function StatCard({
  label,
  value,
  icon: Icon,
  color = 'text-accent-indigo',
  trend,
}: {
  label: string
  value: number | string
  icon: LucideIcon
  color?: string
  trend?: string
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-bg-card p-5 hover:border-border-hover transition-colors group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-text-muted uppercase tracking-wider mb-2">
            {label}
          </p>
          <p className="text-3xl font-semibold text-text-primary tracking-tight">
            {value}
          </p>
          {trend && (
            <p className="text-xs text-text-secondary mt-1">{trend}</p>
          )}
        </div>
        <div
          className={`w-10 h-10 rounded-lg bg-bg-tertiary flex items-center justify-center ${color} group-hover:scale-110 transition-transform`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {/* Subtle gradient accent */}
      <div
        className={`absolute -bottom-8 -right-8 w-24 h-24 rounded-full opacity-5 blur-2xl ${color.replace('text-', 'bg-')}`}
      />
    </div>
  )
}
