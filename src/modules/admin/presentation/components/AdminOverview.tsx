import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity, ArrowRight, Building2, CalendarDays, CircleAlert, FileText, Flag, HeartHandshake,
  MapPinned, MessageCircleMore, RefreshCw, Route, ShieldAlert, Sparkles, UsersRound,
} from 'lucide-react'
import type { AsyncState } from '../../../../shared/types/asyncState'
import { ApiError } from '../../../../shared/api/httpClient'
import { useAuth } from '../../../auth/presentation/useAuth'
import type { AdminSummary, TemporalMetrics } from '../../domain/admin'
import { adminRepository } from '../../infrastructure/HttpAdminRepository'
import { AdminLoading, AdminMetricCard, AdminPageHeader } from './AdminShared'

function StatusBreakdown({ title, metrics, extra }: { title: string; metrics: TemporalMetrics; extra?: Array<{ label: string; value: number }> }) {
  const rows = [
    { label: 'Programados', value: metrics.scheduled, color: 'bg-blue-500' },
    { label: 'En curso', value: metrics.inProgress, color: 'bg-[#f72f85]' },
    { label: 'Finalizados', value: metrics.completed, color: 'bg-emerald-500' },
    ...(extra ?? []).map((item) => ({ ...item, color: 'bg-slate-400' })),
  ]
  return <article className="rounded-[24px] border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-xs font-black uppercase tracking-[.14em] text-slate-400">Actividad</p><h2 className="mt-1 text-xl font-black tracking-[-0.03em]">{title}</h2></div><span className="text-3xl font-black tracking-[-0.05em]">{metrics.total.toLocaleString('es-MX')}</span></div><div className="mt-7 space-y-4">{rows.map((row) => { const percent = metrics.total > 0 ? Math.max(4, (row.value / metrics.total) * 100) : 0; return <div key={row.label}><div className="mb-2 flex items-center justify-between text-xs font-bold"><span className="text-slate-500">{row.label}</span><span className="text-slate-900">{row.value.toLocaleString('es-MX')}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${row.color}`} style={{ width: `${Math.min(100, percent)}%` }} /></div></div> })}</div></article>
}

function QueueCard({ icon: Icon, title, count, helper, to, urgent }: { icon: typeof Flag; title: string; count: number; helper: string; to: string; urgent?: boolean }) {
  return <Link to={to} className="group rounded-[22px] border border-slate-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#f72f85]/30 hover:shadow-xl"><div className="flex items-start justify-between"><span className={`grid size-11 place-items-center rounded-2xl ${urgent ? 'bg-red-50 text-red-600' : 'bg-[#fff0f6] text-[#f72f85]'}`}><Icon className="size-5" /></span><ArrowRight className="size-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#f72f85]" /></div><p className="mt-5 text-3xl font-black tracking-[-0.05em]">{count.toLocaleString('es-MX')}</p><h3 className="mt-1 text-sm font-extrabold text-slate-800">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-400">{helper}</p></Link>
}

function UserDistribution({ summary }: { summary: AdminSummary }) {
  const rows = [
    { label: 'Clientes', value: summary.users.clients, color: 'bg-slate-900' },
    { label: 'Exploradores', value: summary.users.explorers, color: 'bg-[#ff6a1a]' },
    { label: 'Negocios', value: summary.users.businesses, color: 'bg-[#f72f85]' },
    { label: 'Verificadores', value: summary.users.verifiers, color: 'bg-blue-500' },
    { label: 'Administradores', value: summary.users.admins, color: 'bg-violet-500' },
  ]
  return <article className="rounded-[24px] border border-slate-200/80 bg-white p-5 sm:p-6"><p className="text-xs font-black uppercase tracking-[.14em] text-slate-400">Comunidad</p><h2 className="mt-1 text-xl font-black tracking-[-0.03em]">Usuarios por rol</h2><div className="mt-6 space-y-4">{rows.map((row) => <div key={row.label} className="grid grid-cols-[110px_1fr_auto] items-center gap-3 text-xs"><span className="font-bold text-slate-500">{row.label}</span><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${row.color}`} style={{ width: `${summary.users.total > 0 ? Math.max(3, row.value / summary.users.total * 100) : 0}%` }} /></div><span className="font-black text-slate-800">{row.value}</span></div>)}</div></article>
}

export function AdminOverview() {
  const { session, logout } = useAuth()
  const [state, setState] = useState<AsyncState<AdminSummary>>({ status: 'loading' })

  const load = useCallback(() => {
    setState({ status: 'loading' })
    adminRepository.getSummary(session.accessToken).then(
      (data) => setState({ status: 'success', data }),
      (error: unknown) => {
        if (error instanceof ApiError && error.status === 401) logout()
        else setState({ status: 'error', message: error instanceof Error ? error.message : 'No pudimos cargar el resumen.' })
      },
    )
  }, [logout, session.accessToken])

  useEffect(() => { load() }, [load])

  if (state.status === 'loading') return <><AdminPageHeader eyebrow="Centro de control" title="Resumen de Frimeet" description="Una lectura rápida del estado de la plataforma." /><AdminLoading /></>
  if (state.status === 'error') return <div className="mx-auto max-w-lg py-24 text-center"><CircleAlert className="mx-auto size-10 text-red-500" /><h1 className="mt-5 text-3xl font-black">No pudimos cargar el panel</h1><p className="mt-3 text-sm leading-6 text-slate-500">{state.message}</p><button type="button" onClick={load} className="mx-auto mt-6 flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white"><RefreshCw className="size-4" /> Reintentar</button></div>
  if (state.status !== 'success') return <AdminLoading />

  const data = state.data
  const totalPending = data.moderation.openReports + data.moderation.pendingPlaceClaims + data.moderation.pendingSupportRequests

  return <div className="space-y-7">
    <AdminPageHeader eyebrow="Centro de control" title="Resumen de Frimeet" description="Métricas globales y pendientes que requieren atención administrativa." action={<span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-slate-500 ring-1 ring-slate-200"><Activity className="size-4 text-emerald-500" /> Actualizado ahora</span>} />

    <section className="relative overflow-hidden rounded-[30px] bg-[#100d16] p-6 text-white shadow-[0_30px_80px_-45px_rgba(255,47,146,.7)] sm:p-8 lg:p-10">
      <div className="absolute -right-20 -top-28 size-80 rounded-full bg-[#ff2f92]/30 blur-[80px]" /><div className="absolute -bottom-36 left-1/3 size-80 rounded-full bg-[#ff6a1a]/20 blur-[90px]" />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end"><div><span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.07] px-3 py-2 text-xs font-bold text-white/65"><ShieldAlert className="size-4 text-[#ff6f9f]" /> Operación y confianza</span><h2 className="mt-5 max-w-3xl text-4xl font-black leading-[.98] tracking-[-0.055em] sm:text-5xl">Todo Frimeet, bajo control.</h2><p className="mt-4 max-w-xl text-sm leading-6 text-white/50">Prioriza reportes, valida negocios y sigue el crecimiento de la comunidad desde un solo lugar.</p></div><div className="rounded-[24px] border border-white/10 bg-white/[.07] p-5 backdrop-blur"><p className="text-4xl font-black tracking-[-0.055em]">{totalPending}</p><p className="mt-1 text-xs font-bold text-white/50">elementos pendientes</p></div></div>
    </section>

    <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-7">
      <AdminMetricCard icon={UsersRound} label="Usuarios" value={data.users.total} helper={`+${data.users.newLast7Days} esta semana`} color="bg-blue-50 text-blue-600" />
      <AdminMetricCard icon={MapPinned} label="Lugares" value={data.places.total} helper={`${data.places.claimed} reclamados`} color="bg-emerald-50 text-emerald-600" />
      <AdminMetricCard icon={HeartHandshake} label="Grupos" value={data.groups.total} helper="Comunidades privadas" color="bg-violet-50 text-violet-600" />
      <AdminMetricCard icon={Building2} label="Clubs" value={data.clubs.total} helper="Comunidades temáticas" color="bg-orange-50 text-orange-600" />
      <AdminMetricCard icon={CalendarDays} label="Eventos" value={data.events.total} helper={`${data.events.inProgress} en curso`} color="bg-amber-50 text-amber-600" />
      <AdminMetricCard icon={Route} label="Rutas" value={data.routes.total} helper={`${data.routes.inProgress} en curso`} color="bg-[#fff0f6] text-[#f72f85]" />
      <AdminMetricCard icon={FileText} label="Publicaciones" value={data.posts.total} helper={`+${data.posts.newLast7Days} esta semana`} color="bg-slate-100 text-slate-700" />
    </section>

    <section><div className="mb-4"><p className="text-[11px] font-black uppercase tracking-[.16em] text-[#f72f85]">Prioridad</p><h2 className="mt-1 text-2xl font-black tracking-[-0.04em]">Bandejas de revisión</h2></div><div className="grid gap-4 md:grid-cols-3"><QueueCard icon={Flag} title="Reportes abiertos" count={data.moderation.openReports} helper={`${data.moderation.criticalReports} con prioridad crítica`} to="/admin/reportes" urgent={data.moderation.criticalReports > 0} /><QueueCard icon={Building2} title="Reclamos de negocio" count={data.moderation.pendingPlaceClaims} helper="Identidades y evidencias por validar" to="/admin/reclamaciones" /><QueueCard icon={MessageCircleMore} title="Solicitudes adicionales" count={data.moderation.pendingSupportRequests} helper="Negocios que desean reclamar otro lugar" to="/admin/solicitudes" /></div></section>

    <section className="grid gap-5 xl:grid-cols-2"><StatusBreakdown title="Eventos" metrics={data.events} /><StatusBreakdown title="Rutas" metrics={data.routes} extra={[{ label: 'Borradores', value: data.routes.draft }, { label: 'Canceladas', value: data.routes.cancelled }]} /></section>
    <section className="grid gap-5 xl:grid-cols-[1fr_.85fr]"><UserDistribution summary={data} /><article className="rounded-[24px] bg-gradient-to-br from-[#ff2f92] to-[#ff6a1a] p-6 text-white"><Sparkles className="size-7" /><p className="mt-8 text-xs font-black uppercase tracking-[.14em] text-white/60">Interacciones acumuladas</p><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white/15 p-4"><p className="text-2xl font-black">{data.engagement.likes.toLocaleString('es-MX')}</p><p className="mt-1 text-xs text-white/65">Me gusta</p></div><div className="rounded-2xl bg-white/15 p-4"><p className="text-2xl font-black">{data.engagement.comments.toLocaleString('es-MX')}</p><p className="mt-1 text-xs text-white/65">Comentarios</p></div><div className="rounded-2xl bg-white/15 p-4"><p className="text-2xl font-black">{data.engagement.acceptedFriendships.toLocaleString('es-MX')}</p><p className="mt-1 text-xs text-white/65">Amistades</p></div><div className="rounded-2xl bg-white/15 p-4"><p className="text-2xl font-black">{data.engagement.placeVisits.toLocaleString('es-MX')}</p><p className="mt-1 text-xs text-white/65">Visitas a lugares</p></div></div></article></section>
  </div>
}
