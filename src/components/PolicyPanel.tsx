import { Gauge } from 'lucide-react'
import { POLICY_MAX, POLICY_MIN } from '../simulator'
import type { RatePolicy } from '../simulator'
import { Panel } from './Panel'

type PolicyPanelProps = {
  policy: RatePolicy
  onChange: (policy: RatePolicy) => void
}

export function PolicyPanel({ policy, onChange }: PolicyPanelProps) {
  const t = (policy.requestsPerMin - POLICY_MIN) / (POLICY_MAX - POLICY_MIN)
  const strictLabel = t < 0.33 ? 'Strict' : t < 0.66 ? 'Balanced' : 'Permissive'

  return (
    <Panel
      title="Rate-limit policy"
      action={
        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#ffb020]">
          <Gauge className="h-3 w-3" />
          {strictLabel}
        </span>
      }
    >
      <div className="flex items-end justify-between">
        <p className="text-[11px] text-[#8b93a7]">Per-IP token bucket</p>
        <p className="font-mono text-lg text-[#5dff9f]">{policy.requestsPerMin}/min</p>
      </div>
      <input
        type="range"
        min={POLICY_MIN}
        max={POLICY_MAX}
        step={10}
        value={policy.requestsPerMin}
        onChange={(e) => onChange({ requestsPerMin: Number(e.target.value) })}
        className="mt-2 w-full accent-[#5dff9f]"
      />
      <div className="mt-1 flex justify-between font-mono text-[10px] text-[#5c6578]">
        <span>{POLICY_MIN}</span>
        <span>{POLICY_MAX}</span>
      </div>
      <p className="mt-2 text-[11px] leading-snug text-[#8b93a7]">
        Lower limits increase simulated 429s. This slider only shapes the defensive traffic demo — it does not send
        requests to any system.
      </p>
    </Panel>
  )
}
