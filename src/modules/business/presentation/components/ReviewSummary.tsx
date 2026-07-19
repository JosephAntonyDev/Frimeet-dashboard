import { MessageCircleMore, Star } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { PlaceDetails } from '../../domain/business'

function reviewDistribution(place: PlaceDetails) {
  const visibleRatings = place.posts.filter((post) => post.rating !== null).map((post) => post.rating as number)
  const positive = visibleRatings.filter((rating) => rating >= 4).length
  const neutral = visibleRatings.filter((rating) => rating === 3).length
  const negative = visibleRatings.filter((rating) => rating <= 2).length
  const total = positive + neutral + negative

  return {
    data: total > 0
      ? [
          { name: 'Positivas', value: positive, color: '#16c743' },
          { name: 'Neutras', value: neutral, color: '#f7b928' },
          { name: 'Negativas', value: negative, color: '#ef3340' },
        ]
      : [{ name: 'Sin datos', value: 1, color: '#e8e7ee' }],
    total,
  }
}

export function ReviewSummary({ place }: { place: PlaceDetails }) {
  const distribution = reviewDistribution(place)

  return (
    <div>
      <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-[#fff0f6] text-[#ff2f92]"><Star className="size-6 fill-current" /></span>
          <div>
            <p className="text-3xl font-black tracking-[-0.05em] text-slate-950">{place.avgRating.toFixed(1)}</p>
            <p className="text-xs font-semibold text-slate-400">Calificación promedio</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-black text-emerald-500">{place.stats.reviewCount}</p>
          <p className="text-xs text-slate-400">reseñas</p>
        </div>
      </div>

      <div className="relative mt-5 h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={distribution.data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={66} outerRadius={91} paddingAngle={3}>
              {distribution.data.map((entry) => <Cell key={entry.name} fill={entry.color} stroke="transparent" />)}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 14, border: '1px solid #eceaf1', fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div><p className="text-3xl font-black tracking-[-0.05em] text-slate-950">{distribution.total}</p><p className="text-xs text-slate-400">visibles</p></div>
        </div>
      </div>

      <div className="space-y-2.5">
        {distribution.data.filter((item) => item.name !== 'Sin datos').map((item) => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-semibold text-slate-500"><span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />{item.name}</span>
            <strong className="text-slate-950">{item.value}</strong>
          </div>
        ))}
        {distribution.total === 0 && <p className="text-center text-sm leading-6 text-slate-400">Las reseñas con calificación aparecerán aquí.</p>}
      </div>

      <button type="button" className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 py-3 text-sm font-bold text-slate-600 transition hover:border-[#ff2f92]/30 hover:bg-[#fff7fa] hover:text-[#f72f85]"><MessageCircleMore className="size-4" /> Ver comentarios</button>
    </div>
  )
}
