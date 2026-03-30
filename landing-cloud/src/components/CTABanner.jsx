import { ArrowRight, Zap, Terminal } from 'lucide-react'

export default function CTABanner() {
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-950/80 via-dark-800/60 to-dark-900/80" />
      <div className="absolute inset-0 bg-grid-pattern opacity-50" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-brand-600/15 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-600/20 border border-brand-500/30 text-sm text-brand-300 font-medium mb-7">
          <span className="glow-dot" />
          No credit card required
        </div>

        {/* Headline */}
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.05] tracking-tight mb-6 text-balance">
          Your next deploy is{' '}
          <span className="gradient-text">one push away</span>
        </h2>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Join thousands of developers and teams who deploy with confidence. Start for free — upgrade when you're ready.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
          <a href="#pricing" className="btn-primary text-base px-8 py-4 shadow-glow-lg">
            <Zap className="w-4 h-4" />
            Deploy Your First App
            <ArrowRight className="w-4 h-4" />
          </a>
          <a href="#" className="btn-secondary text-base px-8 py-4">
            <Terminal className="w-4 h-4" />
            View Documentation
          </a>
        </div>

        {/* Terminal one-liner */}
        <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-dark-800/80 border border-white/8 font-mono text-sm">
          <span className="text-gray-600">$</span>
          <span className="text-white">npm install -g cloudlaunch && cloudlaunch init</span>
          <button
            className="ml-2 text-xs text-gray-600 hover:text-gray-400 transition-colors"
            onClick={() => navigator.clipboard?.writeText('npm install -g cloudlaunch && cloudlaunch init')}
            title="Copy to clipboard"
          >
            Copy
          </button>
        </div>
      </div>
    </section>
  )
}
