import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TimePoint } from '../simulator'
import { Panel } from './Panel'

type TrafficChartProps = {
  data: TimePoint[]
}

export function TrafficChart({ data }: TrafficChartProps) {
  return (
    <Panel title="Requests over time" action={<span className="font-mono text-[10px] text-[#5c6578]">60s · 2s buckets</span>}>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="allowedFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5dff9f" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#5dff9f" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="blockedFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff4d6d" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#ff4d6d" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1c2230" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#8b93a7', fontSize: 10, fontFamily: 'IBM Plex Mono' }} interval={4} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8b93a7', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                background: '#11151c',
                border: '1px solid #1c2230',
                borderRadius: 4,
                fontSize: 12,
                color: '#d4dbe8',
              }}
              labelStyle={{ color: '#8b93a7' }}
            />
            <Area type="monotone" dataKey="allowed" name="Allowed" stroke="#5dff9f" fill="url(#allowedFill)" strokeWidth={1.6} />
            <Area type="monotone" dataKey="blocked" name="Blocked" stroke="#ff4d6d" fill="url(#blockedFill)" strokeWidth={1.6} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}
