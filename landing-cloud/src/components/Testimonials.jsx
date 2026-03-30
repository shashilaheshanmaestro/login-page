import { Star, Quote, MessageCircle } from 'lucide-react'

const TESTIMONIALS = [
  {
    quote: "We cut our deployment pipeline from 45 minutes down to under 2 minutes with CloudLaunch. The auto-scaling handled our Product Hunt launch without breaking a sweat.",
    name: 'Sarah Chen',
    role: 'CTO',
    company: 'Flowbase',
    avatar: 'SC',
    avatarColor: 'from-blue-500 to-purple-600',
    stars: 5,
  },
  {
    quote: "Finally a platform that just works. I pushed my first app to production in 8 minutes on my lunch break. Preview environments alone are worth the subscription.",
    name: 'Marcus Webb',
    role: 'Senior Engineer',
    company: 'Nexus Labs',
    avatar: 'MW',
    avatarColor: 'from-emerald-500 to-teal-600',
    stars: 5,
  },
  {
    quote: "Migrating from our old infra saved us $3,400/month. CloudLaunch's managed Postgres is rock-solid and the support team actually responds.",
    name: 'Priya Sharma',
    role: 'Founding Engineer',
    company: 'Arkive',
    avatar: 'PS',
    avatarColor: 'from-pink-500 to-rose-600',
    stars: 5,
  },
  {
    quote: "Our team of 12 engineers deploys 30+ times a day. Zero-downtime deploys and instant rollbacks give us the confidence to ship fast without fear.",
    name: 'James Okafor',
    role: 'VP Engineering',
    company: 'Momentum',
    avatar: 'JO',
    avatarColor: 'from-orange-500 to-amber-600',
    stars: 5,
  },
  {
    quote: "The DX is incredible. git push and I'm done. No more writing Kubernetes manifests at 2am or debugging Docker networking issues. 10/10.",
    name: 'Lena Mueller',
    role: 'Full Stack Dev',
    company: 'indie hacker',
    avatar: 'LM',
    avatarColor: 'from-violet-500 to-purple-600',
    stars: 5,
  },
  {
    quote: "Enterprise features without enterprise headaches. SOC2 compliance, SSO, audit logs — everything we need to pass security reviews without slowing down.",
    name: 'David Park',
    role: 'Head of Platform',
    company: 'FinanceFlow',
    avatar: 'DP',
    avatarColor: 'from-cyan-500 to-blue-600',
    stars: 5,
  },
]

function TestimonialCard({ testimonial }) {
  const { quote, name, role, company, avatar, avatarColor, stars } = testimonial

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      {/* Stars */}
      <div className="flex gap-1">
        {Array.from({ length: stars }).map((_, i) => (
          <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-current" />
        ))}
      </div>

      {/* Quote */}
      <blockquote className="text-sm text-gray-300 leading-relaxed flex-1">
        <Quote className="w-4 h-4 text-brand-400/50 inline mr-1 mb-1" />
        {quote}
      </blockquote>

      {/* Author */}
      <div className="flex items-center gap-3 pt-2 border-t border-white/5">
        <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarColor} flex items-center justify-center text-xs font-bold text-white shrink-0`}>
          {avatar}
        </div>
        <div>
          <div className="text-sm font-semibold text-white">{name}</div>
          <div className="text-xs text-gray-500">
            {role} · {company}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Testimonials() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="section-tag mb-4">
            <MessageCircle className="w-3.5 h-3.5" />
            What teams say
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-5 leading-tight tracking-tight">
            Loved by developers{' '}
            <span className="gradient-text">worldwide</span>
          </h2>
          <p className="text-lg text-gray-400">
            Join thousands of teams who trust CloudLaunch to run their production workloads.
          </p>
        </div>

        {/* Masonry-like grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TESTIMONIALS.map((t) => (
            <TestimonialCard key={t.name} testimonial={t} />
          ))}
        </div>

        {/* Social proof bar */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-gray-500">
          <span className="flex items-center gap-2">
            <span className="text-amber-400 font-bold">4.9/5</span> average rating
          </span>
          <span className="w-px h-4 bg-white/10 self-center" />
          <span>
            <span className="text-white font-semibold">12,000+</span> teams deployed
          </span>
          <span className="w-px h-4 bg-white/10 self-center" />
          <span>
            <span className="text-white font-semibold">500k+</span> deployments this month
          </span>
          <span className="w-px h-4 bg-white/10 self-center" />
          <span>
            <span className="text-white font-semibold">99.97%</span> platform uptime
          </span>
        </div>
      </div>
    </section>
  )
}
