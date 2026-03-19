import { Crown, Star } from 'lucide-react'

export default function TierBadge({ tier }: { tier: string }) {
  if (tier === 'vip') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-accent-gold/15 text-accent-gold border border-accent-gold/20">
        <Crown className="w-3 h-3" />
        VIP
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-accent-slate/15 text-accent-slate border border-accent-slate/20">
      <Star className="w-3 h-3" />
      PRO
    </span>
  )
}
