import type { LucideIcon } from 'lucide-react'
import { Inbox, LoaderCircle, X } from 'lucide-react'
import type { PropsWithChildren, ReactNode } from 'react'

const statusStyles: Record<string, string> = {
  submitted: 'bg-amber-50 text-amber-700 ring-amber-200', pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  triaged: 'bg-blue-50 text-blue-700 ring-blue-200', in_review: 'bg-blue-50 text-blue-700 ring-blue-200',
  needs_more_info: 'bg-violet-50 text-violet-700 ring-violet-200', approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200', actioned: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rejected: 'bg-red-50 text-red-700 ring-red-200', dismissed: 'bg-slate-100 text-slate-600 ring-slate-200', duplicate: 'bg-slate-100 text-slate-600 ring-slate-200',
  critical: 'bg-red-50 text-red-700 ring-red-200', high: 'bg-orange-50 text-orange-700 ring-orange-200', normal: 'bg-slate-100 text-slate-600 ring-slate-200', low: 'bg-sky-50 text-sky-700 ring-sky-200',
}

const labels: Record<string, string> = {
  submitted: 'Nuevo', pending: 'Pendiente', triaged: 'Clasificado', in_review: 'En revisión', needs_more_info: 'Falta información',
  approved: 'Aprobado', resolved: 'Resuelto', actioned: 'Acción aplicada', rejected: 'Rechazado', dismissed: 'Descartado', duplicate: 'Duplicado',
  critical: 'Crítica', high: 'Alta', normal: 'Normal', low: 'Baja',
}

export function StatusPill({ value }: { value: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ring-1 ring-inset ${statusStyles[value] ?? 'bg-slate-100 text-slate-600 ring-slate-200'}`}>{labels[value] ?? value.replaceAll('_', ' ')}</span>
}

export function AdminPageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[11px] font-black uppercase tracking-[.18em] text-[#f72f85]">{eyebrow}</p><h1 className="mt-2 text-3xl font-black tracking-[-0.045em] text-slate-950 sm:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p></div>{action}</div>
}

export function AdminMetricCard({ icon: Icon, label, value, helper, color }: { icon: LucideIcon; label: string; value: number; helper: string; color: string }) {
  return <article className="rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-[0_15px_35px_-30px_rgba(15,23,42,.35)]"><div className="flex items-start justify-between"><span className={`grid size-11 place-items-center rounded-2xl ${color}`}><Icon className="size-5" /></span><span className="text-3xl font-black tracking-[-0.05em] text-slate-950">{value.toLocaleString('es-MX')}</span></div><p className="mt-5 text-sm font-extrabold text-slate-800">{label}</p><p className="mt-1 text-xs leading-5 text-slate-400">{helper}</p></article>
}

export function AdminEmptyState({ title, description }: { title: string; description: string }) {
  return <div className="rounded-[24px] border border-dashed border-slate-200 bg-white px-6 py-16 text-center"><Inbox className="mx-auto size-9 text-slate-300" /><h3 className="mt-4 font-black text-slate-700">{title}</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">{description}</p></div>
}

export function AdminLoading({ label = 'Cargando información' }: { label?: string }) {
  return <div className="grid min-h-[360px] place-items-center rounded-[24px] border border-slate-200 bg-white"><div className="text-center"><LoaderCircle className="mx-auto size-8 animate-spin text-[#f72f85]" /><p className="mt-3 text-sm font-bold text-slate-400">{label}</p></div></div>
}

export function AdminDialog({ title, description, onClose, children, footer }: PropsWithChildren<{ title: string; description?: string; onClose: () => void; footer?: ReactNode }>) {
  return <div className="fixed inset-0 z-[70] grid place-items-end bg-slate-950/45 p-0 backdrop-blur-sm sm:place-items-center sm:p-5" role="dialog" aria-modal="true" aria-label={title}><div className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[30px] bg-white shadow-2xl sm:max-w-xl sm:rounded-[30px]"><div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 p-5 backdrop-blur sm:p-6"><div><h2 className="text-xl font-black tracking-[-0.03em] text-slate-950">{title}</h2>{description && <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>}</div><button type="button" onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500"><X className="size-5" /></button></div><div className="p-5 sm:p-6">{children}</div>{footer && <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-white/95 p-4 backdrop-blur sm:p-5">{footer}</div>}</div></div>
}

export function AdminActionButton({ children, onClick, loading, tone = 'dark', disabled }: PropsWithChildren<{ onClick: () => void; loading?: boolean; tone?: 'dark' | 'pink' | 'danger' | 'light'; disabled?: boolean }>) {
  const tones = { dark: 'bg-slate-950 text-white hover:bg-slate-800', pink: 'bg-[#f72f85] text-white hover:bg-[#e92377]', danger: 'bg-red-600 text-white hover:bg-red-700', light: 'bg-slate-100 text-slate-700 hover:bg-slate-200' }
  return <button type="button" onClick={onClick} disabled={loading || disabled} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold transition disabled:cursor-not-allowed disabled:opacity-55 ${tones[tone]}`}>{loading && <LoaderCircle className="size-4 animate-spin" />}{children}</button>
}
