import { ShieldOff, X } from 'lucide-react'
import { useState } from 'react'
import { isValidIpv4 } from '../simulator'
import { Panel } from './Panel'

type BlocklistPanelProps = {
  ips: readonly string[]
  onBlock: (ip: string) => void
  onUnblock: (ip: string) => void
}

export function BlocklistPanel({ ips, onBlock, onUnblock }: BlocklistPanelProps) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)

  function submit(): void {
    const ip = draft.trim()
    if (!isValidIpv4(ip)) {
      setError('Enter a valid IPv4 address')
      return
    }
    if (ips.includes(ip)) {
      setError('IP is already blocked')
      return
    }
    onBlock(ip)
    setDraft('')
    setError(null)
  }

  return (
    <Panel
      title="IP blocklist"
      action={<span className="font-mono text-[10px] text-[#ff4d6d]">{ips.length} denied</span>}
    >
      <form
        className="mb-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            setError(null)
          }}
          placeholder="203.0.113.10"
          className="min-w-0 flex-1 rounded border border-[#1c2230] bg-[#090b10] px-2 py-1 font-mono text-[11px] text-[#d4dbe8] outline-none placeholder:text-[#5c6578] focus:border-[#ff4d6d]/40"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded border border-[#ff4d6d]/30 bg-[#ff4d6d]/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ff4d6d]"
        >
          <ShieldOff className="h-3 w-3" />
          Block
        </button>
      </form>
      {error && <p className="mb-2 text-[10px] text-[#ff4d6d]">{error}</p>}
      <ul className="max-h-[160px] space-y-1 overflow-auto">
        {ips.length === 0 && <li className="text-[11px] text-[#5c6578]">No operator-blocked IPs. Persisted in localStorage.</li>}
        {ips.map((ip) => (
          <li key={ip} className="flex items-center justify-between rounded border border-[#1c2230] bg-[#090b10] px-2 py-1">
            <span className="font-mono text-[11px] text-[#d4dbe8]">{ip}</span>
            <button
              type="button"
              onClick={() => onUnblock(ip)}
              className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-[#8b93a7] hover:text-[#5dff9f]"
            >
              <X className="h-3 w-3" />
              Unblock
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
