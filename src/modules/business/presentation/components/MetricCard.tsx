import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: number | string
  helper: string
  icon: LucideIcon
  accent: string
}

export function MetricCard({ label, value, helper, icon: Icon, accent }: MetricCardProps) {
  return (
    <article className="group relative overflow-hidden rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-[0_12px_34px_-30px_rgba(25,17,43,.5)] transition hover:-translate-y-1 hover:shadow-[0_22px_44px_-30px_rgba(25,17,43,.55)]">
      <span className={`absolute -right-7 -top-7 size-24 rounded-full opacity-[.08] ${accent}`} />
      <div className="relative flex items-start justify-between">
        <span className={`grid size-11 place-items-center rounded-2xl text-white shadow-lg ${accent}`}><Icon className="size-5" /></span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-600">Total</span>
      </div>
      <p className="relative mt-5 text-3xl font-black tracking-[-0.05em] text-slate-950">{value}</p>
      <p className="relative mt-1 text-sm font-bold text-slate-700">{label}</p>
      <p className="relative mt-1 text-xs text-slate-400">{helper}</p>
    </article>
  )
}
