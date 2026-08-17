import { Pause, Play, Shield } from 'lucide-react'
import { formatClock } from '../simulator'

type HeaderProps = {
  live: boolean
  onToggleLive: () => void
  eventCount: number
  now: number
}

export function Header({ live, onToggleLive, eventCount, now }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1c2230] bg-[#090b10] px-4 py-2.5">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded border border-[#5dff9f]/30 bg-[#5dff9f]/10">
          <Shield className="h-4 w-4 text-[#5dff9f]" strokeWidth={2.2} />
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <h1 className="text-[15px] font-semibold tracking-wide text-[#e8edf6]">APISentry</h1>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#8b93a7]">Operations console</span>
          </div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#5dff9f]/80">
            Simulated traffic · defensive monitoring demo
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 sm:flex">
          <span
            className={`h-1.5 w-1.5 rounded-full ${live ? 'animate-pulse bg-[#5dff9f] shadow-[0_0_8px_#5dff9f]' : 'bg-[#8b93a7]'}`}
          />
          <span className={`font-mono text-[11px] uppercase tracking-[0.18em] ${live ? 'text-[#5dff9f]' : 'text-[#8b93a7]'}`}>
            {live ? 'Live feed' : 'Paused'}
          </span>
        </div>
        <div className="font-mono text-[11px] text-[#8b93a7]">
          EVENTS <span className="text-[#d4dbe8]">{eventCount.toLocaleString()}</span>
        </div>
        <div className="font-mono text-[11px] text-[#d4dbe8]">{formatClock(now)}</div>
        <button
          type="button"
          onClick={onToggleLive}
          className="inline-flex items-center gap-1.5 rounded border border-[#1c2230] bg-[#11151c] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#d4dbe8] hover:border-[#5dff9f]/40 hover:text-[#5dff9f]"
        >
          {live ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {live ? 'Pause' : 'Resume'}
        </button>
      </div>
    </header>
  )
}
