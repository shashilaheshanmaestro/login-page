import { useState } from 'react'
import { Check, Zap, Building2, Users, ArrowRight, Star } from 'lucide-react'

const PLANS = [
  {
    name: 'Hobby',
    icon: Zap,
    monthlyPrice: 0,
    annualPrice: 0,
    description: 'Perfect for personal projects and experimenting.',
    color: 'text-gray-400',
    cta: 'Get Started Free',
    ctaStyle: 'btn-secondary',
    features: [
      '3 projects',
      '1 GB RAM per service',
      '10 GB storage',
      'Shared compute',
      'Community support',
      'Custom domain (1)',
      'Auto-deploy from Git',
      'Basic analytics',
    ],
    unavailable: ['Preview environments', 'Team members', 'Priority support'],
  },
  {
    name: 'Pro',
    icon: Star,
    monthlyPrice: 20,
    annualPrice: 16,
    description: 'For developers who want more power and collaboration.',
    color: 'text-brand-400',
    popular: true,
    cta: 'Start Pro Trial',
    ctaStyle: 'btn-primary',
    features: [
      'Unlimited projects',
      '8 GB RAM per service',
      '100 GB storage',
      'Dedicated compute',
      'Email support',
      'Custom domains (10)',
      'Preview environments',
      'Team members (5)',
      'Advanced analytics',
      'Zero-downtime deploys',
    ],
    unavailable: ['SLA guarantee', 'SSO / SAML'],
  },
  {
    name: 'Team',
    icon: Users,
    monthlyPrice: 49,
    annualPrice: 39,
    description: 'For teams shipping production applications at scale.',
    color: 'text-purple-400',
    features: [
      'Unlimited projects',
      '32 GB RAM per service',
      '500 GB storage',
      'High-performance compute',
      'Priority support (24h)',
      'Unlimited domains',
      'Preview environments',
      'Unlimited team members',
      'Audit logs',
      'Zero-downtime deploys',
      '99.9% SLA',
      'SSO / SAML',
    ],
    unavailable: [],
    cta: 'Start Team Trial',
    ctaStyle: 'btn-secondary',
  },
  {
    name: 'Enterprise',
    icon: Building2,
    monthlyPrice: null,
    annualPrice: null,
    description: 'Custom contracts, dedicated infrastructure, and white-glove support.',
    color: 'text-amber-400',
    features: [
      'Everything in Team',
      'Dedicated infrastructure',
      'Custom SLA (up to 99.99%)',
      'HIPAA / SOC2 compliant',
      'Custom contracts',
      'Dedicated account manager',
      'On-prem option',
      'Volume discounts',
    ],
    unavailable: [],
    cta: 'Contact Sales',
    ctaStyle: 'btn-secondary',
  },
]

function PricingCard({ plan, annual }) {
  const { name, icon: Icon, monthlyPrice, annualPrice, description, color, popular, cta, ctaStyle, features, unavailable } = plan
  const price = annual ? annualPrice : monthlyPrice
  const isEnterprise = price === null

  return (
    <div
      className={`relative flex flex-col rounded-2xl p-7 transition-all duration-300 ${
        popular
          ? 'bg-brand-600/10 border-2 border-brand-500/50 shadow-glow-lg scale-[1.02]'
          : 'glass-card'
      }`}
    >
      {popular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-600 text-white shadow-glow">
            Most Popular
          </span>
        </div>
      )}

      {/* Plan header */}
      <div className="mb-6">
        <div className={`inline-flex items-center gap-2 ${color} mb-3`}>
          <Icon className="w-5 h-5" />
          <span className="font-bold text-sm uppercase tracking-wider">{name}</span>
        </div>

        <div className="mb-2">
          {isEnterprise ? (
            <span className="text-4xl font-black text-white">Custom</span>
          ) : (
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-white">
                {price === 0 ? 'Free' : `$${price}`}
              </span>
              {price > 0 && (
                <span className="text-gray-500 mb-1.5">/mo{annual && <span className="text-xs text-brand-400 ml-1">billed annually</span>}</span>
              )}
            </div>
          )}
        </div>
        <p className="text-sm text-gray-400 leading-relaxed">{description}</p>
      </div>

      {/* CTA */}
      <a href="#" className={`${ctaStyle} w-full justify-center mb-7 ${popular ? '' : ''}`}>
        {cta}
        <ArrowRight className="w-4 h-4" />
      </a>

      {/* Divider */}
      <div className="h-px bg-white/5 mb-5" />

      {/* Features */}
      <ul className="space-y-2.5 flex-1">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-gray-300">
            <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
            <span>{f}</span>
          </li>
        ))}
        {unavailable?.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-gray-600">
            <div className="w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center">
              <div className="w-1.5 h-px bg-gray-700" />
            </div>
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Pricing() {
  const [annual, setAnnual] = useState(true)

  return (
    <section id="pricing" className="relative py-24 lg:py-32 overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-600/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="section-tag mb-4">
            <Star className="w-3.5 h-3.5" />
            Simple pricing
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-5 leading-tight tracking-tight">
            Start free, scale{' '}
            <span className="gradient-text">as you grow</span>
          </h2>
          <p className="text-lg text-gray-400">
            No hidden fees. No surprises. Cancel anytime.
          </p>

          {/* Annual toggle */}
          <div className="inline-flex items-center gap-3 mt-7 p-1 rounded-xl bg-dark-700/80 border border-white/8">
            <button
              onClick={() => setAnnual(false)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                !annual ? 'bg-white text-dark-900 shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                annual ? 'bg-white text-dark-900 shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              Annual
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-xs font-bold">
                -20%
              </span>
            </button>
          </div>
        </div>

        {/* Plans grid */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
          {PLANS.map((plan) => (
            <PricingCard key={plan.name} plan={plan} annual={annual} />
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center text-sm text-gray-500 mt-10">
          All plans include SSL, custom domains, and basic DDoS protection. Need a custom plan?{' '}
          <a href="#" className="text-brand-400 hover:text-brand-300 transition-colors font-medium">
            Talk to sales
          </a>
        </p>
      </div>
    </section>
  )
}
