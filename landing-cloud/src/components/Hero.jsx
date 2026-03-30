import { useState, useEffect } from 'react'
import { ArrowRight, Play, Terminal, CheckCircle2, Zap, Globe, GitBranch } from 'lucide-react'

const ROTATING_WORDS = ['Faster', 'Smarter', 'Simpler', 'Instantly']

const TERMINAL_LINES = [
  { text: '$ cloudlaunch deploy', type: 'command', delay: 0 },
  { text: '→ Detecting framework: React + Vite', type: 'info', delay: 600 },
  { text: '→ Building project...', type: 'info', delay: 1100 },
  { text: '✓ Build completed (4.2s)', type: 'success', delay: 1900 },
  { text: '→ Provisioning infrastructure...', type: 'info', delay: 2400 },
  { text: '✓ Deployed to production', type: 'success', delay: 3100 },
  { text: '→ https://myapp.cloudlaunch.app', type: 'url', delay: 3600 },
]

const STATS = [
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '<5s', label: 'Deploy time' },
  { value: '40+', label: 'Regions' },
  { value: '500k+', label: 'Deployments' },
]

function TerminalDemo() {
  const [visibleLines, setVisibleLines] = useState([])
  const [cursor, setCursor] = useState(true)

  useEffect(() => {
    TERMINAL_LINES.forEach((line) => {
      const t = setTimeout(() => {
        setVisibleLines((prev) => [...prev, line])
      }, line.delay)
      return () => clearTimeout(t)
    })
  }, [])

  useEffect(() => {
    const interval = setInterval(() => setCursor((c) => !c), 530)
    return () => clearInterval(interval)
  }, [])

  const getLineColor = (type) => {
    switch (type) {
      case 'command': return 'text-white font-semibold'
      case 'success': return 'text-emerald-400'
      case 'url': return 'text-brand-400 underline'
      default: return 'text-gray-400'
    }
  }

  return (
    <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.8)] bg-dark-800/60 backdrop-blur-xl">
      {/* Window chrome */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-dark-700/50">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
        <div className="flex-1 text-center">
          <span className="text-xs text-gray-500 font-mono">cloudlaunch — terminal</span>
        </div>
      </div>

      {/* Terminal body */}
      <div className="p-5 font-mono text-sm space-y-1.5 min-h-[220px]">
        {visibleLines.map((line, i) => (
          <div key={i} className={`${getLineColor(line.type)} animate-fade-in-up`}>
            {line.text}
          </div>
        ))}
        {visibleLines.length < TERMINAL_LINES.length && (
          <span className={`inline-block w-2 h-4 bg-brand-400 ${cursor ? 'opacity-100' : 'opacity-0'} transition-opacity`} />
        )}
      </div>

      {/* Glow at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-dark-900/50 to-transparent pointer-events-none" />
    </div>
  )
}

function AnimatedWord() {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const cycle = () => {
      setVisible(false)
      setTimeout(() => {
        setIndex((i) => (i + 1) % ROTATING_WORDS.length)
        setVisible(true)
      }, 300)
    }
    const interval = setInterval(cycle, 2800)
    return () => clearInterval(interval)
  }, [])

  return (
    <span
      className="gradient-text"
      style={{
        transition: 'opacity 0.3s ease, transform 0.3s ease',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        display: 'inline-block',
      }}
    >
      {ROTATING_WORDS[index]}
    </span>
  )
}

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-100" />
      <div className="absolute inset-0 bg-hero-glow" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-600/8 rounded-full blur-[120px] pointer-events-none" />

      {/* Floating orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-brand-600/10 rounded-full blur-3xl animate-float pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-600/8 rounded-full blur-3xl animate-float pointer-events-none" style={{ animationDelay: '3s' }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Copy */}
          <div className="space-y-8">
            {/* Announcement badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-brand-600/10 border border-brand-500/20 text-sm font-medium text-brand-300">
              <span className="glow-dot" />
              <span>Now in public beta — free forever plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>

            {/* Headline */}
            <div className="space-y-3">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight text-balance">
                Deploy Apps{' '}
                <AnimatedWord />
              </h1>
              <p className="text-xl text-gray-400 max-w-lg leading-relaxed font-light">
                Push your code, we handle the rest. Auto-scaling infrastructure, zero-downtime deploys, and global CDN — all in one platform.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4">
              <a href="#pricing" className="btn-primary text-base px-7 py-3.5">
                <Zap className="w-4 h-4" />
                Start Deploying Free
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2.5 text-sm font-medium text-gray-400 hover:text-white transition-colors group"
              >
                <span className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center group-hover:border-white/30 transition-colors">
                  <Play className="w-3 h-3 fill-current" />
                </span>
                See how it works
              </a>
            </div>

            {/* Trust signals */}
            <div className="flex flex-wrap items-center gap-5 pt-2">
              {[
                { icon: CheckCircle2, text: 'No credit card required' },
                { icon: Globe, text: 'Global CDN included' },
                { icon: GitBranch, text: 'Git-based deploys' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-1.5 text-sm text-gray-500">
                  <Icon className="w-4 h-4 text-brand-400" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Terminal + stats */}
          <div className="space-y-6">
            <TerminalDemo />

            {/* Stats grid */}
            <div className="grid grid-cols-4 gap-3">
              {STATS.map(({ value, label }) => (
                <div
                  key={label}
                  className="glass-card rounded-xl p-3 text-center transition-all duration-200"
                >
                  <div className="text-xl font-bold text-white">{value}</div>
                  <div className="text-xs text-gray-500 mt-0.5 leading-tight">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
        <span className="text-xs text-gray-500 tracking-widest uppercase">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-gray-500 to-transparent" />
      </div>
    </section>
  )
}
