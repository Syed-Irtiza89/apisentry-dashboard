export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type RatePolicy = {
  requestsPerMin: number
}

export type NodeStatus = 'healthy' | 'degraded' | 'offline'

export type MiddlewareNode = {
  id: string
  label: string
  region: string
  status: NodeStatus
  loadPct: number
  rps: number
}

export type LogEntry = {
  id: string
  ts: number
  method: HttpMethod
  path: string
  ip: string
  status: number
  latencyMs: number
  country: string
  userAgent: string
  flagged: boolean
  flagReason: string | null
  nodeId: string
}

export type Kpis = {
  rps: number
  blockedPct: number
  p95Ms: number
  uniqueIps: number
}

export type TimePoint = {
  label: string
  total: number
  allowed: number
  blocked: number
}

export type StatusSlice = {
  status: string
  count: number
  fill: string
}

export const NODES = [
  { id: 'edge-iad-01', label: 'IAD-01', region: 'us-east-1' },
  { id: 'edge-fra-02', label: 'FRA-02', region: 'eu-central-1' },
  { id: 'edge-sin-03', label: 'SIN-03', region: 'ap-southeast-1' },
] as const

export const POLICY_MIN = 20
export const POLICY_MAX = 600
export const DEFAULT_POLICY: RatePolicy = { requestsPerMin: 120 }

const LS_BLOCKLIST = 'apisentry.blocklist'
const LS_POLICY = 'apisentry.policy'

const METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

const NORMAL_PATHS = [
  '/api/v1/users',
  '/api/v1/users/me',
  '/api/v1/orders',
  '/api/v1/orders/checkout',
  '/api/v1/products',
  '/api/v1/products/search',
  '/api/v1/auth/session',
  '/api/v1/billing/invoices',
  '/api/v1/webhooks',
  '/api/v1/notifications',
  '/api/v1/metrics',
  '/healthz',
] as const

const SUSPICIOUS_PATHS = [
  '/../admin',
  '/api/v1/../../../etc/passwd',
  '/wp-admin',
  '/.env',
  '/phpmyadmin',
  '/api/v1/debug/pprof',
] as const

const SCANNER_UAS = [
  'sqlmap/1.8',
  'Nikto/2.5',
  'Nmap Scripting Engine',
  'masscan/1.3',
  'ZmEu scanner',
] as const

const NORMAL_UAS = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
  'okhttp/4.12.0',
  'APISentry-SDK/2.1',
  'Stripe-Hook/1.0',
] as const

const COUNTRIES = ['US', 'DE', 'SG', 'BR', 'IN', 'GB', 'JP', 'NL', 'AU', 'CA'] as const

const THREAT_IPS = ['185.220.101.42', '91.219.237.18', '45.155.205.233'] as const

const STATUS_FILL: Record<string, string> = {
  '200': '#5dff9f',
  '201': '#3dcc7a',
  '204': '#2a9d5c',
  '401': '#ffb020',
  '403': '#ff6b4a',
  '404': '#c9a227',
  '429': '#ff4d6d',
  '500': '#ff2d55',
}

let ipPool: string[] = []
let seq = 0

function pick<T>(items: readonly T[]): T {
  const item = items[Math.floor(Math.random() * items.length)]
  if (item === undefined) {
    throw new Error('pick() called with an empty list')
  }
  return item
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomIp(): string {
  return `${randInt(11, 223)}.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`
}

function ensureIpPool(): void {
  if (ipPool.length > 0) return
  ipPool = [...THREAT_IPS, ...Array.from({ length: 42 }, () => randomIp())]
}

function nextId(): string {
  seq += 1
  return `evt_${seq}_${Date.now().toString(36)}`
}

function pickNodeId(): string {
  return pick(NODES).id
}

function pickClientIp(preferThreat: boolean): string {
  ensureIpPool()
  if (preferThreat && Math.random() < 0.55) {
    return pick(THREAT_IPS)
  }
  if (Math.random() < 0.78) {
    return pick(ipPool)
  }
  return randomIp()
}

function rateLimitProbability(policy: RatePolicy): number {
  const t = (policy.requestsPerMin - POLICY_MIN) / (POLICY_MAX - POLICY_MIN)
  const clamped = Math.min(1, Math.max(0, t))
  return 0.22 * (1 - clamped) + 0.025
}

function makeBase(overrides: Partial<LogEntry> & Pick<LogEntry, 'method' | 'path' | 'ip' | 'status'>): LogEntry {
  return {
    id: nextId(),
    ts: Date.now(),
    latencyMs: randInt(8, 90),
    country: pick(COUNTRIES),
    userAgent: pick(NORMAL_UAS),
    flagged: false,
    flagReason: null,
    nodeId: pickNodeId(),
    ...overrides,
  }
}

export function generateEntry(blockedIps: ReadonlySet<string>, policy: RatePolicy): LogEntry {
  const threatIp = Math.random() < 0.18
  const ip = pickClientIp(threatIp)

  if (blockedIps.has(ip)) {
    return makeBase({
      method: pick(METHODS),
      path: pick(NORMAL_PATHS),
      ip,
      status: 403,
      latencyMs: randInt(3, 14),
      flagged: true,
      flagReason: 'IP on operator blocklist',
    })
  }

  const rateP = rateLimitProbability(policy)
  const roll = Math.random()

  if (roll < rateP) {
    return makeBase({
      method: pick(['GET', 'POST', 'PUT'] as const),
      path: pick(NORMAL_PATHS),
      ip,
      status: 429,
      latencyMs: randInt(4, 22),
      flagged: true,
      flagReason: `Rate limit exceeded (${policy.requestsPerMin}/min policy)`,
    })
  }

  if (roll < rateP + 0.07) {
    return makeBase({
      method: pick(['GET', 'POST'] as const),
      path: pick(['/api/v1/auth/session', '/api/v1/users/me'] as const),
      ip,
      status: 401,
      latencyMs: randInt(6, 40),
      flagged: true,
      flagReason: 'Auth burst / invalid token',
    })
  }

  if (roll < rateP + 0.12) {
    return makeBase({
      method: 'GET',
      path: pick(SUSPICIOUS_PATHS),
      ip,
      status: 403,
      latencyMs: randInt(5, 28),
      flagged: true,
      flagReason: 'Suspicious path traversal signature',
    })
  }

  if (roll < rateP + 0.16) {
    const ua = pick(SCANNER_UAS)
    return makeBase({
      method: 'GET',
      path: pick([...SUSPICIOUS_PATHS, ...NORMAL_PATHS] as const),
      ip,
      status: 403,
      latencyMs: randInt(7, 35),
      userAgent: ua,
      flagged: true,
      flagReason: `Scanner user-agent (${ua})`,
    })
  }

  const method = pick(METHODS)
  const path = pick(NORMAL_PATHS)
  const noise = Math.random()

  if (noise < 0.04) {
    return makeBase({
      method,
      path,
      ip,
      status: 404,
      latencyMs: randInt(10, 70),
    })
  }

  if (noise < 0.055) {
    return makeBase({
      method,
      path,
      ip,
      status: 500,
      latencyMs: randInt(80, 420),
      flagged: true,
      flagReason: 'Upstream 5xx from origin',
    })
  }

  const okStatus = method === 'POST' || method === 'PUT' ? pick([200, 201] as const) : pick([200, 200, 200, 204] as const)

  return makeBase({
    method,
    path,
    ip,
    status: okStatus,
    latencyMs: randInt(6, 140),
  })
}

export function generateBatch(
  blockedIps: ReadonlySet<string>,
  policy: RatePolicy,
  size = randInt(2, 5),
): LogEntry[] {
  if (Math.random() < 0.09) {
    const ip = pickClientIp(true)
    const burst = randInt(3, 5)
    return Array.from({ length: burst }, () => {
      if (blockedIps.has(ip)) {
        return generateEntry(blockedIps, policy)
      }
      return makeBase({
        method: pick(['GET', 'POST'] as const),
        path: '/api/v1/auth/session',
        ip,
        status: 401,
        latencyMs: randInt(5, 32),
        flagged: true,
        flagReason: 'Auth burst / invalid token',
      })
    })
  }

  return Array.from({ length: size }, () => generateEntry(blockedIps, policy))
}

export function seedHistory(blockedIps: ReadonlySet<string>, policy: RatePolicy, count = 90): LogEntry[] {
  const now = Date.now()
  const entries: LogEntry[] = []
  for (let i = 0; i < count; i += 1) {
    const entry = generateEntry(blockedIps, policy)
    entry.ts = now - (count - i) * 650
    entries.push(entry)
  }
  return entries.toReversed()
}

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))
  return sorted[idx] ?? 0
}

export function computeKpis(entries: LogEntry[], now = Date.now(), windowMs = 5000): Kpis {
  const windowed = entries.filter((e) => now - e.ts <= windowMs)
  const sample = windowed.length > 0 ? windowed : entries.slice(0, 50)
  const rps = windowed.length / (windowMs / 1000)
  const blocked = sample.filter((e) => e.flagged || e.status === 403 || e.status === 429).length
  const blockedPct = sample.length === 0 ? 0 : (blocked / sample.length) * 100
  return {
    rps,
    blockedPct,
    p95Ms: percentile(
      sample.map((e) => e.latencyMs),
      95,
    ),
    uniqueIps: new Set(sample.map((e) => e.ip)).size,
  }
}

export function buildTimeSeries(entries: LogEntry[], now = Date.now(), windowSec = 60, bucketSec = 2): TimePoint[] {
  const start = now - windowSec * 1000
  const buckets = new Map<number, TimePoint>()
  const bucketMs = bucketSec * 1000

  for (let t = start; t <= now; t += bucketMs) {
    const key = Math.floor(t / bucketMs)
    const d = new Date(key * bucketMs)
    const label = `${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
    buckets.set(key, { label, total: 0, allowed: 0, blocked: 0 })
  }

  for (const entry of entries) {
    if (entry.ts < start) continue
    const key = Math.floor(entry.ts / bucketMs)
    const bucket = buckets.get(key)
    if (!bucket) continue
    bucket.total += 1
    if (entry.flagged) bucket.blocked += 1
    else bucket.allowed += 1
  }

  return [...buckets.values()]
}

export function buildStatusBreakdown(entries: LogEntry[]): StatusSlice[] {
  const counts = new Map<string, number>()
  for (const entry of entries) {
    const key = String(entry.status)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([status, count]) => ({
      status,
      count,
      fill: STATUS_FILL[status] ?? '#8b93a7',
    }))
}

export function deriveNodes(entries: LogEntry[], now = Date.now()): MiddlewareNode[] {
  const windowMs = 8000
  const recent = entries.filter((e) => now - e.ts <= windowMs)

  return NODES.map((node, index) => {
    const mine = recent.filter((e) => e.nodeId === node.id)
    const rps = mine.length / (windowMs / 1000)
    const errors = mine.filter((e) => e.status >= 400).length
    const errorRate = mine.length === 0 ? 0 : errors / mine.length
    const p95 = percentile(
      mine.map((e) => e.latencyMs),
      95,
    )
    const loadPct = Math.min(96, Math.round(rps * 18 + errorRate * 25 + p95 / 12))

    let status: NodeStatus = 'healthy'
    if (errorRate > 0.42 || p95 > 280) status = 'degraded'
    if (mine.length === 0 && recent.length > 8 && index === 2 && errorRate > 0.5) {
      status = 'offline'
    }

    return {
      id: node.id,
      label: node.label,
      region: node.region,
      status,
      loadPct,
      rps,
    }
  })
}

export function formatClock(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString('en-GB', { hour12: false })
}

export function formatTime(ts: number): string {
  const d = new Date(ts)
  const ms = String(d.getMilliseconds()).padStart(3, '0')
  return `${formatClock(ts)}.${ms}`
}

function isPolicy(value: unknown): value is RatePolicy {
  if (typeof value !== 'object' || value === null) return false
  if (!('requestsPerMin' in value)) return false
  return typeof value.requestsPerMin === 'number'
}

export function loadBlocklist(): string[] {
  try {
    const raw = localStorage.getItem(LS_BLOCKLIST)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    return []
  }
}

export function loadPolicy(): RatePolicy {
  try {
    const raw = localStorage.getItem(LS_POLICY)
    if (!raw) return { ...DEFAULT_POLICY }
    const parsed: unknown = JSON.parse(raw)
    if (!isPolicy(parsed)) return { ...DEFAULT_POLICY }
    const n = Math.round(parsed.requestsPerMin)
    return { requestsPerMin: Math.min(POLICY_MAX, Math.max(POLICY_MIN, n)) }
  } catch {
    return { ...DEFAULT_POLICY }
  }
}

export function saveBlocklist(ips: readonly string[]): void {
  localStorage.setItem(LS_BLOCKLIST, JSON.stringify(ips))
}

export function savePolicy(policy: RatePolicy): void {
  localStorage.setItem(LS_POLICY, JSON.stringify(policy))
}

export function isValidIpv4(value: string): boolean {
  const parts = value.split('.')
  if (parts.length !== 4) return false
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false
    const n = Number(part)
    return n >= 0 && n <= 255
  })
}
