import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { AudiencePoint } from '../../domain/business'

export function AudienceChart({ data }: { data: AudiencePoint[] }) {
  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 4, left: -22, bottom: 0 }} barGap={2}>
          <CartesianGrid stroke="#e8e7ee" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="segment" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <Tooltip contentStyle={{ borderRadius: 14, border: '1px solid #eceaf1', fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 11, paddingTop: 14 }} />
          <Bar name="-18" dataKey="under18" fill="#ff4c9a" radius={[5, 5, 0, 0]} />
          <Bar name="18-24" dataKey="from18to24" fill="#8b5cf6" radius={[5, 5, 0, 0]} />
          <Bar name="25-34" dataKey="from25to34" fill="#4489ff" radius={[5, 5, 0, 0]} />
          <Bar name="35+" dataKey="over35" fill="#f4bc22" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
