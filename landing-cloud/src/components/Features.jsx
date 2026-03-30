import { useState } from 'react'
import {
  Rocket, Globe, Shield, Zap, GitBranch, Database,
  Activity, Lock, RefreshCw, Server, Code2, Layers,
} from 'lucide-react'

const FEATURES = [
  {
    icon: Rocket,
    title: 'One-Click Deploy',
    description: 'Push to Git and watch your app go live automatically. No configuration needed.',
    color: 'from-orange-500/20 to-orange-600/5',
    iconColor: 'text-orange-400',
    borderHover: 'hover:border-orange-500/30',
  },
  {
    icon: Globe,
    title: 'Global Edge Network',
    description: 'Your app runs on 40+ edge locations worldwide. Ultra-low latency for every user.',
    color: 'from-blue-500/20 to-blue-600/5',
    iconColor: 'text-blue-400',
    borderHover: 'hover:border-blue-500/30',
  },
  {
    icon: Zap,
    title: 'Auto-Scaling',
    description: 'Handle any traffic spike without manual intervention. Scale from 0 to millions.',
    color: 'from-yellow-500/20 to-yellow-600/5',
    iconColor: 'text-yellow-400',
    borderHover: 'hover:border-yellow-500/30',
  },
  {
    icon: Shield,
    title: 'Built-in Security',
    description: 'TLS/SSL, DDoS protection, and WAF included out of the box. Your apps stay safe.',
    color: 'from-emerald-500/20 to-emerald-600/5',
    iconColor: 'text-emerald-400',
    borderHover: 'hover:border-emerald-500/30',
  },
  {
    icon: GitBranch,
    title: 'Preview Environments',
    description: 'Every pull request gets its own live URL. Review changes before merging.',
    color: 'from-purple-500/20 to-purple-600/5',
    iconColor: 'text-purple-400',
    borderHover: 'hover:border-purple-500/30',
  },
  {
    icon: Database,
    title: 'Managed Databases',
    description: 'Postgres, Redis, and MySQL — provisioned in seconds, backed up daily.',
    color: 'from-cyan-500/20 to-cyan-600/5',
    iconColor: 'text-cyan-400',
    borderHover: 'hover:border-cyan-500/30',
  },
  {
    icon: Activity,
    title: 'Real-time Observability',
    description: 'Logs, metrics, and traces in a unified dashboard. Spot issues before users do.',
    color: 'from-pink-500/20 to-pink-600/5',
    iconColor: 'text-pink-400',
    borderHover: 'hover:border-pink-500/30',
  },
  {
    icon: Lock,
    title: 'Secrets Management',
    description: 'Encrypted environment variables with rotation support. No more leaked credentials.',
    color: 'from-red-500/20 to-red-600/5',
    iconColor: 'text-red-400',
    borderHover: 'hover:border-red-500/30',
  },
  {
    icon: RefreshCw,
    title: 'Zero-Downtime Deploys',
    description: 'Blue/green deployments with instant rollback capability. Ship without fear.',
    color: 'from-indigo-500/20 to-indigo-600/5',
    iconColor: 'text-indigo-400',
    borderHover: 'hover:border-indigo-500/30',
  },
]

const SUPPORTED = [
  { label: 'Node.js', icon: '⬡' },
  { label: 'Python', icon: '🐍' },
  { label: 'Go', icon: '🔵' },
  { label: 'Rust', icon: '🦀' },
  { label: 'Ruby', icon: '💎' },
  { label: 'Java', icon: '☕' },
  { label: 'PHP', icon: '🐘' },
  { label: 'Docker', icon: '🐳' },
]

function FeatureCard({ icon: Icon, title, description, color, iconColor, borderHover }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className={`relative group glass-card rounded-2xl p-6 transition-all duration-300 cursor-default ${borderHover}
        ${hovered ? 'transform -translate-y-1 shadow-card-hover' : 'shadow-card'}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Icon */}
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 transition-transform duration-300 ${hovered ? 'scale-110' : ''}`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>

      {/* Content */}
      <h3 className="font-semibold text-white text-base mb-2">{title}</h3>
      <p className="text-sm text-gray-400 leading-relaxed">{description}</p>

      {/* Hover glow */}
      {hovered && (
        <div className="absolute inset-0 rounded-2xl bg-white/[0.02] pointer-events-none transition-opacity" />
      )}
    </div>
  )
}

export default function Features() {
  return (
    <section id="features" className="relative py-24 lg:py-32">
      {/* Subtle separator */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-tag mb-4">
            <Layers className="w-3.5 h-3.5" />
            Everything you need
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-5 leading-tight tracking-tight">
            Built for modern{' '}
            <span className="gradient-text">engineering teams</span>
          </h2>
          <p className="text-lg text-gray-400 leading-relaxed">
            From solo developers to enterprise teams, CloudLaunch provides every tool you need to ship faster and run reliably at any scale.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>

        {/* Supported runtimes */}
        <div className="relative rounded-2xl border border-white/6 bg-white/[0.02] p-8 text-center overflow-hidden">
          <div className="absolute inset-0 bg-card-glow opacity-50" />
          <div className="relative">
            <p className="text-sm text-gray-500 font-medium uppercase tracking-widest mb-6">
              Supports every major runtime & framework
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {SUPPORTED.map(({ label, icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/8 text-sm text-gray-300 hover:bg-white/10 hover:border-white/15 hover:text-white transition-all duration-200 cursor-default"
                >
                  <span>{icon}</span>
                  <span className="font-medium">{label}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-brand-600/10 border border-brand-500/20 text-sm text-brand-300">
                <Code2 className="w-3.5 h-3.5" />
                <span className="font-medium">+ more</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
