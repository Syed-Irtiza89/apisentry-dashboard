import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { StatusSlice } from '../simulator'
import { Panel } from './Panel'

type StatusChartProps = {
  data: StatusSlice[]
}

export function StatusChart({ data }: StatusChartProps) {
  return (
    <Panel title="Status code breakdown" action={<span className="font-mono text-[10px] text-[#5c6578]">Current buffer</span>}>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="#1c2230" strokeDasharray="3 6" vertical={false} />
            <XAxis dataKey="status" tick={{ fill: '#8b93a7', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8b93a7', fontSize: 10, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: '#11151c' }}
              contentStyle={{
                background: '#11151c',
                border: '1px solid #1c2230',
                borderRadius: 4,
                fontSize: 12,
                color: '#d4dbe8',
              }}
            />
            <Bar dataKey="count" name="Count" radius={[3, 3, 0, 0]}>
              {data.map((slice) => (
                <Cell key={slice.status} fill={slice.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}
