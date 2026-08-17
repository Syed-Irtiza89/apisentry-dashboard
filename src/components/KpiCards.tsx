import { Activity, Ban, Clock3, Globe2 } from 'lucide-react'
import type { Kpis } from '../simulator'

type KpiCardsProps = {
  kpis: Kpis
}

const CARDS = [
  {
    key: 'rps' as const,
    label: 'Requests / sec',
    icon: Activity,
    format: (k: Kpis) => k.rps.toFixed(1),
    tone: 'text-[#5dff9f]',
  },
  {
    key: 'blocked' as const,
    label: 'Blocked',
    icon: Ban,
    format: (k: Kpis) => `${k.blockedPct.toFixed(1)}%`,
    tone: 'text-[#ff4d6d]',
  },
  {
    key: 'p95' as const,
    label: 'p95 latency',
    icon: Clock3,
    format: (k: Kpis) => `${Math.round(k.p95Ms)} ms`,
    tone: 'text-[#ffb020]',
  },
  {
    key: 'ips' as const,
    label: 'Unique IPs',
    icon: Globe2,
    format: (k: Kpis) => String(k.uniqueIps),
    tone: 'text-[#6ea8ff]',
  },
]

export function KpiCards({ kpis }: KpiCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {CARDS.map((card) => {
        const Icon = card.icon
        return (
          <article key={card.key} className="rounded border border-[#1c2230] bg-[#0c0f14] px-3 py-2.5">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8b93a7]">{card.label}</p>
              <Icon className={`h-3.5 w-3.5 ${card.tone}`} />
            </div>
            <p className={`font-mono text-2xl font-medium leading-none ${card.tone}`}>{card.format(kpis)}</p>
            <p className="mt-1.5 text-[10px] uppercase tracking-[0.12em] text-[#5c6578]">5s rolling window</p>
          </article>
        )
      })}
    </div>
  )
}
