import { Ban, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { HttpMethod, LogEntry } from '../simulator'
import { formatTime } from '../simulator'
import { Panel } from './Panel'

type StatusFilter = 'all' | '2xx' | '4xx' | '5xx' | '401' | '403' | '429'
type MethodFilter = 'all' | HttpMethod

type RequestLogProps = {
  entries: LogEntry[]
  blockedIps: ReadonlySet<string>
  onBlock: (ip: string) => void
}

const METHOD_TONE: Record<HttpMethod, string> = {
  GET: 'text-[#5dff9f]',
  POST: 'text-[#6ea8ff]',
  PUT: 'text-[#ffb020]',
  PATCH: 'text-[#c084fc]',
  DELETE: 'text-[#ff4d6d]',
}

function statusTone(status: number): string {
  if (status >= 500) return 'text-[#ff4d6d]'
  if (status === 429 || status === 403) return 'text-[#ff4d6d]'
  if (status === 401 || status === 404) return 'text-[#ffb020]'
  return 'text-[#5dff9f]'
}

function matchesStatus(entry: LogEntry, filter: StatusFilter): boolean {
  if (filter === 'all') return true
  if (filter === '2xx') return entry.status >= 200 && entry.status < 300
  if (filter === '4xx') return entry.status >= 400 && entry.status < 500
  if (filter === '5xx') return entry.status >= 500
  return String(entry.status) === filter
}

export function RequestLog({ entries, blockedIps, onBlock }: RequestLogProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [method, setMethod] = useState<MethodFilter>('all')
  const [flaggedOnly, setFlaggedOnly] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter((entry) => {
      if (flaggedOnly && !entry.flagged) return false
      if (method !== 'all' && entry.method !== method) return false
      if (!matchesStatus(entry, status)) return false
      if (q.length === 0) return true
      const haystack = `${entry.ip} ${entry.path} ${entry.flagReason ?? ''} ${entry.userAgent} ${entry.country}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [entries, flaggedOnly, method, query, status])

  const visible = filtered.slice(0, 120)

  return (
    <Panel
      title="Request log"
      bodyClassName="p-0"
      action={
        <span className="font-mono text-[10px] text-[#5c6578]">
          {visible.length}/{filtered.length} shown
        </span>
      }
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1c2230] px-3 py-2">
        <label className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute top-1.5 left-2 h-3.5 w-3.5 text-[#5c6578]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search IP, path, reason…"
            className="w-full rounded border border-[#1c2230] bg-[#090b10] py-1 pr-2 pl-7 font-mono text-[11px] text-[#d4dbe8] outline-none placeholder:text-[#5c6578] focus:border-[#5dff9f]/40"
          />
        </label>
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as MethodFilter)}
          className="rounded border border-[#1c2230] bg-[#090b10] px-2 py-1 text-[11px] text-[#d4dbe8] outline-none"
        >
          <option value="all">All methods</option>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          className="rounded border border-[#1c2230] bg-[#090b10] px-2 py-1 text-[11px] text-[#d4dbe8] outline-none"
        >
          <option value="all">All status</option>
          <option value="2xx">2xx</option>
          <option value="4xx">4xx</option>
          <option value="5xx">5xx</option>
          <option value="401">401</option>
          <option value="403">403</option>
          <option value="429">429</option>
        </select>
        <label className="flex items-center gap-1.5 text-[11px] text-[#8b93a7]">
          <input
            type="checkbox"
            checked={flaggedOnly}
            onChange={(e) => setFlaggedOnly(e.target.checked)}
            className="accent-[#ff4d6d]"
          />
          Flagged only
        </label>
      </div>

      <div className="max-h-[420px] overflow-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="sticky top-0 bg-[#0c0f14]">
            <tr className="text-[10px] uppercase tracking-[0.14em] text-[#5c6578]">
              <th className="px-3 py-2 font-medium">Time</th>
              <th className="px-2 py-2 font-medium">Method</th>
              <th className="px-2 py-2 font-medium">Path</th>
              <th className="px-2 py-2 font-medium">IP</th>
              <th className="px-2 py-2 font-medium">CC</th>
              <th className="px-2 py-2 font-medium">Status</th>
              <th className="px-2 py-2 font-medium">Lat</th>
              <th className="px-2 py-2 font-medium">Flag</th>
              <th className="px-2 py-2 font-medium" />
            </tr>
          </thead>
          <tbody>
            {visible.map((entry) => {
              const alreadyBlocked = blockedIps.has(entry.ip)
              return (
                <tr
                  key={entry.id}
                  className={`border-t border-[#1c2230]/80 text-[11px] ${entry.flagged ? 'bg-[#ff4d6d]/5' : 'hover:bg-[#11151c]'}`}
                >
                  <td className="px-3 py-1.5 font-mono text-[#8b93a7] whitespace-nowrap">{formatTime(entry.ts)}</td>
                  <td className={`px-2 py-1.5 font-mono font-medium ${METHOD_TONE[entry.method]}`}>{entry.method}</td>
                  <td className="max-w-[220px] truncate px-2 py-1.5 font-mono text-[#d4dbe8]" title={entry.path}>
                    {entry.path}
                  </td>
                  <td className="px-2 py-1.5 font-mono text-[#c5cde0]">{entry.ip}</td>
                  <td className="px-2 py-1.5 font-mono text-[#8b93a7]">{entry.country}</td>
                  <td className={`px-2 py-1.5 font-mono font-medium ${statusTone(entry.status)}`}>{entry.status}</td>
                  <td className="px-2 py-1.5 font-mono text-[#8b93a7]">{entry.latencyMs}ms</td>
                  <td className="max-w-[200px] truncate px-2 py-1.5 text-[#ff4d6d]" title={entry.flagReason ?? ''}>
                    {entry.flagReason ?? '—'}
                  </td>
                  <td className="px-2 py-1.5">
                    <button
                      type="button"
                      disabled={alreadyBlocked}
                      onClick={() => onBlock(entry.ip)}
                      className="inline-flex items-center gap-1 rounded border border-[#1c2230] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[#8b93a7] hover:border-[#ff4d6d]/50 hover:text-[#ff4d6d] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Ban className="h-3 w-3" />
                      {alreadyBlocked ? 'Blocked' : 'Block'}
                    </button>
                  </td>
                </tr>
              )
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-[12px] text-[#5c6578]">
                  No requests match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
