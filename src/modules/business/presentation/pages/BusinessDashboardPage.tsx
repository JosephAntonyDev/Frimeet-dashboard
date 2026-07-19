import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BookImage,
  ChevronRight,
  Eye,
  Heart,
  Info,
  MapPin,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  Star,
  Store,
  UsersRound,
} from 'lucide-react'
import { ApiError } from '../../../../shared/api/httpClient'
import { DashboardShell } from '../../../../shared/layout/DashboardShell'
import type { AsyncState } from '../../../../shared/types/asyncState'
import { InlineAlert } from '../../../../shared/ui/feedback/InlineAlert'
import { useAuth } from '../../../auth/presentation/useAuth'
import { buildPreviewAnalytics } from '../../application/buildPreviewAnalytics'
import type { BusinessDashboardData, PlacePost } from '../../domain/business'
import { businessRepository } from '../../infrastructure/HttpBusinessRepository'
import { AudienceChart } from '../components/AudienceChart'
import { BusinessSetupState } from '../components/BusinessSetupState'
import { DashboardCard } from '../components/DashboardCard'
import { DashboardSkeleton } from '../components/DashboardSkeleton'
import { MetricCard } from '../components/MetricCard'
import { PeakHoursChart } from '../components/PeakHoursChart'
import { PerformanceChart } from '../components/PerformanceChart'
import { ReviewSummary } from '../components/ReviewSummary'

const dateFormatter = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' })

function avatarFallback(name: string) {
  return name.slice(0, 1).toUpperCase()
}

function RecentReview({ post }: { post: PlacePost }) {
  return (
    <article className="min-w-[290px] flex-1 rounded-[22px] border border-slate-200 bg-white p-5 sm:min-w-0">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-950 text-sm font-black text-white">
          {post.authorAvatarUrl ? <img src={post.authorAvatarUrl} alt="" className="size-full object-cover" /> : avatarFallback(post.authorName)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-extrabold text-slate-950">{post.authorName}</p>
            {post.rating !== null && <span className="flex items-center gap-1 text-xs font-bold text-slate-500"><Star className="size-3.5 fill-[#ff7a1a] text-[#ff7a1a]" /> {post.rating.toFixed(1)}</span>}
          </div>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{post.description || 'Compartió una valoración de este lugar.'}</p>
          <p className="mt-3 text-xs font-semibold text-slate-300">{dateFormatter.format(new Date(post.createdAt))}</p>
        </div>
      </div>
    </article>
  )
}

function PublicationCard({ post }: { post: PlacePost }) {
  return (
    <article className="group overflow-hidden rounded-[22px] border border-slate-200 bg-white">
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#ff2f92] to-[#ff6a1a]">
        {post.mediaUrl ? <img src={post.mediaUrl} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid size-full place-items-center"><BookImage className="size-10 text-white/80" /></div>}
        <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur">Publicación</span>
      </div>
      <div className="p-4">
        <p className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-slate-800">{post.description || 'Conoce lo más reciente de nuestro negocio.'}</p>
        <div className="mt-4 flex items-center gap-4 text-xs font-semibold text-slate-400"><span className="flex items-center gap-1"><Heart className="size-3.5" /> {post.likeCount}</span><span className="flex items-center gap-1"><MessageSquareText className="size-3.5" /> {post.commentCount}</span></div>
      </div>
    </article>
  )
}

export function BusinessDashboardPage({ previewData }: { previewData?: BusinessDashboardData } = {}) {
  const { session, logout } = useAuth()
  const [state, setState] = useState<AsyncState<BusinessDashboardData>>(
    previewData ? { status: 'success', data: previewData } : { status: 'loading' },
  )

  function loadDashboard() {
    setState({ status: 'loading' })
    businessRepository.getDashboard(session.accessToken).then(
      (data) => setState({ status: 'success', data }),
      (cause: unknown) => {
        if (cause instanceof ApiError && cause.status === 401) logout()
        else setState({ status: 'error', message: cause instanceof Error ? cause.message : 'No pudimos cargar el dashboard.' })
      },
    )
  }

  useEffect(() => {
    if (previewData) return
    let active = true
    setState({ status: 'loading' })
    businessRepository.getDashboard(session.accessToken).then(
      (data) => {
        if (active) setState({ status: 'success', data })
      },
      (cause: unknown) => {
        if (!active) return
        if (cause instanceof ApiError && cause.status === 401) logout()
        else setState({ status: 'error', message: cause instanceof Error ? cause.message : 'No pudimos cargar el dashboard.' })
      },
    )
    return () => {
      active = false
    }
  }, [logout, previewData, session.accessToken])

  const activeData = state.status === 'success' ? state.data : null
  const place = activeData?.place ?? null
  const analytics = useMemo(() => (place ? buildPreviewAnalytics(place.id) : null), [place])
  const reviewPosts = place?.posts.filter((post) => post.rating !== null).slice(0, 3) ?? []
  const publications = place?.posts.slice(0, 3) ?? []

  return (
    <DashboardShell activePlaceName={place?.name ?? activeData?.summary.ownedPlaces[0]?.name} activePlaceImage={place?.primaryMediaUrl ?? activeData?.summary.ownedPlaces[0]?.primaryMediaUrl}>
      {state.status === 'loading' && <DashboardSkeleton />}

      {state.status === 'error' && (
        <div className="mx-auto max-w-xl py-24 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-[22px] bg-red-50 text-red-500"><Info className="size-7" /></span>
          <h1 className="mt-6 text-3xl font-black tracking-[-0.04em] text-slate-950">No pudimos abrir tu dashboard</h1>
          <p className="mt-3 leading-7 text-slate-500">{state.message}</p>
          <button type="button" onClick={loadDashboard} className="mx-auto mt-7 flex h-12 items-center gap-2 rounded-2xl bg-slate-950 px-5 text-sm font-bold text-white"><RefreshCw className="size-4" /> Reintentar</button>
        </div>
      )}

      {state.status === 'success' && !place && <BusinessSetupState summary={state.data.summary} />}

      {state.status === 'success' && place && analytics && (
        <div className="space-y-6 sm:space-y-7">
          <section id="resumen" className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#ff2f92] via-[#ff3f76] to-[#ff6a1a] p-6 text-white shadow-[0_28px_70px_-34px_rgba(255,47,146,.8)] sm:p-8 lg:p-10">
            <div className="absolute -right-12 -top-20 size-64 rounded-full bg-white/15 blur-[10px]" />
            <div className="absolute bottom-[-60%] right-[20%] size-80 rounded-full bg-[#a9f520]/25 blur-[75px]" />
            <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-2 text-xs font-bold backdrop-blur"><Store className="size-4" /> Negocio verificado</span>
                <p className="text-sm font-semibold text-white/75">Bienvenido de nuevo,</p>
                <h1 className="mt-1 max-w-3xl text-4xl font-black leading-[.98] tracking-[-0.055em] sm:text-5xl lg:text-6xl">{place.name}</h1>
                <p className="mt-5 flex max-w-xl items-center gap-2 text-sm text-white/70"><MapPin className="size-4 shrink-0" /><span className="truncate">{place.address || 'Completa la dirección de tu negocio'}</span></p>
              </div>
              <div className="flex items-center gap-4 rounded-[24px] border border-white/20 bg-white/15 p-4 pr-6 backdrop-blur-xl">
                <span className="grid size-12 place-items-center rounded-2xl bg-white text-[#ff4b6f]"><UsersRound className="size-6" /></span>
                <div><p className="text-3xl font-black tracking-[-0.05em]">{place.stats.visitCount}</p><p className="text-xs font-semibold text-white/65">visitas registradas</p></div>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <MetricCard icon={Star} value={place.stats.reviewCount} label="Reseñas" helper="Opiniones del lugar" accent="bg-gradient-to-br from-[#ff7a1a] to-[#ffad32]" />
            <MetricCard icon={Heart} value={place.stats.favoriteCount} label="Favoritos" helper="Personas que te guardaron" accent="bg-gradient-to-br from-[#ff2f92] to-[#ff62a7]" />
            <MetricCard icon={UsersRound} value={place.stats.visitCount} label="Visitas" helper="Asistencias registradas" accent="bg-gradient-to-br from-[#00b93e] to-[#4fd26b]" />
            <MetricCard icon={Eye} value={place.stats.postCount} label="Publicaciones" helper="Contenido del negocio" accent="bg-gradient-to-br from-[#4388ff] to-[#6b9fff]" />
          </section>

          <InlineAlert tone="info" title="Vista previa de analítica" description="Los totales anteriores son reales. Las tendencias semanales, horas pico y audiencia son una demostración visual hasta habilitar la telemetría histórica en la API." />

          <div id="analitica" className="grid scroll-mt-28 gap-6 xl:grid-cols-[1.5fr_.72fr]">
            <DashboardCard title="Rendimiento semanal" eyebrow="Visibilidad" action={<span className="rounded-full bg-[#fff0f6] px-3 py-1.5 text-xs font-bold text-[#f72f85]">Últimos 7 días</span>}>
              <PerformanceChart data={analytics.weekly} />
              <div className="mt-3 flex flex-wrap justify-center gap-5 text-xs font-semibold text-slate-500"><span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-[#ff2f92]" />Visitas</span><span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-[#ff7a1a]" />Interacciones</span></div>
            </DashboardCard>
            <DashboardCard id="resenas" title="Resumen de reseñas" eyebrow="Reputación"><ReviewSummary place={place} /></DashboardCard>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <DashboardCard title="Horas pico en tu negocio" eyebrow="Afluencia" action={<ChevronRight className="size-5 text-slate-300" />}>
              <PeakHoursChart data={analytics.peakHours} />
              <p className="mt-3 text-xs leading-5 text-slate-400">El tamaño del círculo representa la afluencia estimada en cada horario.</p>
            </DashboardCard>
            <DashboardCard title="Conoce a tus visitantes" eyebrow="Audiencia" action={<ChevronRight className="size-5 text-slate-300" />}>
              <AudienceChart data={analytics.audience} />
              <p className="mt-3 text-xs leading-5 text-slate-400">Distribución de demostración por segmento y rango de edad.</p>
            </DashboardCard>
          </div>

          <DashboardCard title="Comentarios recientes" eyebrow="Comunidad" action={<button type="button" className="flex items-center gap-1 text-sm font-bold text-[#f72f85]">Ver todos <ChevronRight className="size-4" /></button>}>
            {reviewPosts.length > 0 ? (
              <div className="flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible">{reviewPosts.map((post) => <RecentReview key={post.id} post={post} />)}</div>
            ) : (
              <div className="rounded-2xl bg-slate-50 px-5 py-10 text-center"><MessageSquareText className="mx-auto size-7 text-slate-300" /><p className="mt-3 text-sm font-bold text-slate-500">Todavía no hay reseñas visibles</p><p className="mt-1 text-xs text-slate-400">Las opiniones aparecerán aquí.</p></div>
            )}
          </DashboardCard>

          <DashboardCard id="negocio" title="Contenido de tu negocio" eyebrow="Publicaciones" action={<button type="button" className="flex items-center gap-1 text-sm font-bold text-[#f72f85]">Administrar <ArrowUpRight className="size-4" /></button>}>
            {publications.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{publications.map((post) => <PublicationCard key={post.id} post={post} />)}</div>
            ) : (
              <div className="rounded-[22px] border border-dashed border-slate-200 bg-slate-50 p-9 text-center"><Sparkles className="mx-auto size-8 text-[#ff4c88]" /><h3 className="mt-3 font-black text-slate-800">Tu espacio está listo para brillar</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">Publica desde tu lugar en la app móvil y el contenido aparecerá aquí.</p></div>
            )}
            <button type="button" className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff2f92] to-[#ff6a1a] px-5 text-sm font-extrabold text-white shadow-[0_15px_35px_-18px_rgba(255,47,146,.7)]"><Sparkles className="size-4" /> Crear nueva promoción <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px]">Próximamente</span></button>
          </DashboardCard>

          <footer className="flex flex-col items-center justify-between gap-2 px-2 pb-3 pt-2 text-center text-xs text-slate-400 sm:flex-row sm:text-left"><p>Frimeet para Negocios · Información conectada con tu cuenta</p><p>¿Necesitas ayuda? support.frimeet@gmail.com</p></footer>
        </div>
      )}
    </DashboardShell>
  )
}
