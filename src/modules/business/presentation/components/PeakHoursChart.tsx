import { ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts'
import type { PeakHourPoint } from '../../domain/business'

const dayLabels = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

export function PeakHoursChart({ data }: { data: PeakHourPoint[] }) {
  return (
    <div className="h-[310px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 16, right: 8, bottom: 18, left: -14 }}>
          <XAxis type="number" dataKey="hour" domain={[8, 22]} ticks={[8, 10, 12, 14, 16, 18, 20, 22]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(value) => `${value}h`} />
          <YAxis type="number" dataKey="day" domain={[1, 7]} ticks={[1, 2, 3, 4, 5, 6, 7]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(value) => dayLabels[value - 1] ?? ''} />
          <ZAxis type="number" dataKey="visitors" range={[130, 1250]} />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: 14, border: '1px solid #eceaf1', fontSize: 12 }} formatter={(value, name) => [String(value), name === 'visitors' ? 'Visitantes' : name]} />
          <Scatter data={data} fill="#ff2f92" fillOpacity={0.68} stroke="#ff2f92" strokeWidth={2} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}
