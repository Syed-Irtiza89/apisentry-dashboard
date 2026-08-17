import { useCallback, useEffect, useMemo, useState } from 'react'
import { BlocklistPanel } from './components/BlocklistPanel'
import { Header } from './components/Header'
import { KpiCards } from './components/KpiCards'
import { NodeHealth } from './components/NodeHealth'
import { PolicyPanel } from './components/PolicyPanel'
import { RequestLog } from './components/RequestLog'
import { StatusChart } from './components/StatusChart'
import { TrafficChart } from './components/TrafficChart'
import {
  buildStatusBreakdown,
  buildTimeSeries,
  computeKpis,
  deriveNodes,
  generateBatch,
  loadBlocklist,
  loadPolicy,
  saveBlocklist,
  savePolicy,
  seedHistory,
} from './simulator'
import type { LogEntry, RatePolicy } from './simulator'

const MAX_LOGS = 360

export default function App() {
  const [live, setLive] = useState(true)
  const [now, setNow] = useState(() => Date.now())
  const [blocklist, setBlocklist] = useState<string[]>(() => loadBlocklist())
  const [policy, setPolicy] = useState<RatePolicy>(() => loadPolicy())
  const [logs, setLogs] = useState<LogEntry[]>(() => seedHistory(new Set(loadBlocklist()), loadPolicy()))

  const blockedSet = useMemo(() => new Set(blocklist), [blocklist])

  const kpis = useMemo(() => computeKpis(logs, now), [logs, now])
  const series = useMemo(() => buildTimeSeries(logs, now), [logs, now])
  const statusData = useMemo(() => buildStatusBreakdown(logs), [logs])
  const nodes = useMemo(() => deriveNodes(logs, now), [logs, now])

  useEffect(() => {
    saveBlocklist(blocklist)
  }, [blocklist])

  useEffect(() => {
    savePolicy(policy)
  }, [policy])

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!live) return
    const id = window.setInterval(() => {
      setLogs((prev) => {
        const batch = generateBatch(blockedSet, policy)
        return [...batch.toReversed(), ...prev].slice(0, MAX_LOGS)
      })
    }, 800)
    return () => window.clearInterval(id)
  }, [blockedSet, live, policy])

  const blockIp = useCallback((ip: string) => {
    setBlocklist((prev) => (prev.includes(ip) ? prev : [ip, ...prev]))
  }, [])

  const unblockIp = useCallback((ip: string) => {
    setBlocklist((prev) => prev.filter((item) => item !== ip))
  }, [])

  return (
    <div className="min-h-screen bg-[#07080b] text-[#d4dbe8]">
      <Header live={live} onToggleLive={() => setLive((v) => !v)} eventCount={logs.length} now={now} />
      <main className="space-y-3 px-4 py-3">
        <KpiCards kpis={kpis} />
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <TrafficChart data={series} />
          </div>
          <div className="xl:col-span-4">
            <StatusChart data={statusData} />
          </div>
          <div className="xl:col-span-8">
            <RequestLog entries={logs} blockedIps={blockedSet} onBlock={blockIp} />
          </div>
          <div className="space-y-3 xl:col-span-4">
            <NodeHealth nodes={nodes} />
            <PolicyPanel policy={policy} onChange={setPolicy} />
            <BlocklistPanel ips={blocklist} onBlock={blockIp} onUnblock={unblockIp} />
          </div>
        </div>
      </main>
    </div>
  )
}
