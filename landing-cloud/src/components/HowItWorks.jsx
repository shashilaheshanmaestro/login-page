import { GitBranch, Cpu, Globe, ArrowRight, Terminal } from 'lucide-react'

const STEPS = [
  {
    step: '01',
    icon: GitBranch,
    title: 'Connect your repository',
    description: 'Link GitHub, GitLab, or Bitbucket. CloudLaunch automatically detects your framework and language — no configuration files required.',
    code: 'git push origin main',
    codeLabel: 'trigger deploy',
    color: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    stepColor: 'text-blue-400',
  },
  {
    step: '02',
    icon: Cpu,
    title: 'We build & optimize',
    description: 'Our build system compiles, bundles, and optimizes your app. Docker? We containerize it. Static site? We publish to the global CDN.',
    code: '✓ Build completed in 4.2s',
    codeLabel: 'build output',
    color: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    stepColor: 'text-purple-400',
  },
  {
    step: '03',
    icon: Globe,
    title: 'Live globally in seconds',
    description: 'Your app is deployed across 40+ regions with automatic failover. Custom domain? SSL certificate provisioned instantly.',
    code: 'https://myapp.cloudlaunch.app',
    codeLabel: 'live url',
    color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    stepColor: 'text-emerald-400',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 lg:py-32">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="section-tag mb-4">
            <Terminal className="w-3.5 h-3.5" />
            How it works
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-5 leading-tight tracking-tight">
            From code to live in{' '}
            <span className="gradient-text">under a minute</span>
          </h2>
          <p className="text-lg text-gray-400">
            Three steps is all it takes. No DevOps degree required.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connecting line (desktop) */}
          <div className="absolute top-16 left-[calc(50%_-_500px)] right-[calc(50%_-_500px)] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent hidden lg:block" />

          <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
            {STEPS.map((step, i) => {
              const Icon = step.icon
              return (
                <div key={step.step} className="relative group">
                  {/* Step number & icon */}
                  <div className="flex items-center gap-4 mb-5">
                    <div className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${step.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-4xl font-black opacity-30 ${step.stepColor}`}>{step.step}</span>
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                  <p className="text-gray-400 leading-relaxed text-sm mb-5">{step.description}</p>

                  {/* Code snippet */}
                  <div className="rounded-xl bg-dark-700/60 border border-white/6 px-4 py-3">
                    <div className="text-xs text-gray-600 font-mono mb-1 uppercase tracking-wider">{step.codeLabel}</div>
                    <code className={`text-sm font-mono ${i === 2 ? 'text-brand-400' : i === 1 ? 'text-emerald-400' : 'text-white'}`}>
                      {step.code}
                    </code>
                  </div>

                  {/* Arrow connector */}
                  {i < STEPS.length - 1 && (
                    <div className="absolute -right-5 top-6 hidden md:flex items-center justify-center">
                      <ArrowRight className="w-5 h-5 text-gray-700" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
