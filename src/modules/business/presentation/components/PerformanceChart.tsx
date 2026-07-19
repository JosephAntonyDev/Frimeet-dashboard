import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { WeeklyPerformancePoint } from '../../domain/business'

export function PerformanceChart({ data }: { data: WeeklyPerformancePoint[] }) {
  return (
    <div className="h-[290px] w-full sm:h-[330px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 6, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="visitsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff2f92" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#ff2f92" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="interactionsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff7a1a" stopOpacity={0.26} />
              <stop offset="100%" stopColor="#ff7a1a" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e8e7ee" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
          <Tooltip contentStyle={{ borderRadius: 16, border: '1px solid #eceaf1', boxShadow: '0 18px 45px -20px rgba(30,20,50,.3)', fontSize: 12 }} />
          <Area type="monotone" dataKey="interactions" name="Interacciones" stroke="#ff7a1a" strokeWidth={2.5} fill="url(#interactionsGradient)" />
          <Area type="monotone" dataKey="visits" name="Visitas" stroke="#ff2f92" strokeWidth={3} fill="url(#visitsGradient)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
