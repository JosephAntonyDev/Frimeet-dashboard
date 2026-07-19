import { Building2, CheckCircle2, Clock3, HelpCircle, MapPin, RefreshCw, ShieldAlert } from 'lucide-react'
import type { BusinessSummary } from '../../domain/business'
import { DashboardCard } from './DashboardCard'

const claimLabels: Record<string, { label: string; tone: string; icon: typeof Clock3 }> = {
  pending: { label: 'Esperando revisión', tone: 'bg-amber-50 text-amber-700', icon: Clock3 },
  in_review: { label: 'En revisión', tone: 'bg-blue-50 text-blue-700', icon: RefreshCw },
  needs_more_info: { label: 'Falta información', tone: 'bg-orange-50 text-orange-700', icon: ShieldAlert },
  approved: { label: 'Aprobado', tone: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
  rejected: { label: 'No aprobado', tone: 'bg-red-50 text-red-700', icon: ShieldAlert },
}

export function BusinessSetupState({ summary }: { summary: BusinessSummary }) {
  const latestClaim = summary.claims[0]
  const claimState = latestClaim ? claimLabels[latestClaim.status] : null
  const ClaimIcon = claimState?.icon ?? HelpCircle

  return (
    <div className="mx-auto max-w-5xl py-5 sm:py-10">
      <div className="relative overflow-hidden rounded-[32px] bg-slate-950 p-7 text-white shadow-2xl sm:p-10 lg:p-14">
        <div className="absolute -right-20 -top-20 size-64 rounded-full bg-[#ff2f92]/35 blur-[80px]" />
        <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-[#ff6a1a]/25 blur-[90px]" />
        <div className="relative z-10 max-w-2xl">
          <span className="mb-7 grid size-14 place-items-center rounded-[20px] bg-white/10"><Building2 className="size-7 text-[#ff7db5]" /></span>
          <p className="text-sm font-extrabold uppercase tracking-[.16em] text-[#ff7db5]">Tu espacio de negocio</p>
          <h1 className="mt-3 text-4xl font-black leading-[1.02] tracking-[-0.05em] sm:text-6xl">Primero, conectemos tu lugar.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/60 sm:text-lg">Cuando tu solicitud sea aprobada, aquí aparecerán los datos, publicaciones y herramientas de tu negocio.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <DashboardCard title={latestClaim ? latestClaim.placeName : 'Aún no has reclamado un lugar'} eyebrow="Estado de verificación">
          {latestClaim && claimState ? (
            <div>
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold ${claimState.tone}`}><ClaimIcon className="size-4" /> {claimState.label}</span>
              <p className="mt-5 text-sm leading-6 text-slate-500">Tu expediente está seguro. Te avisaremos en la app cuando exista una actualización.</p>
              {latestClaim.requestedEvidenceNote && (
                <div className="mt-5 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900"><strong>El equipo solicitó:</strong> {latestClaim.requestedEvidenceNote}</div>
              )}
            </div>
          ) : (
            <div>
              <p className="text-sm leading-6 text-slate-500">Reclama y verifica el negocio que administras desde Frimeet móvil para habilitar este dashboard.</p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#fff0f6] px-3 py-2 text-sm font-bold text-[#f72f85]"><MapPin className="size-4" /> Hazlo desde la app móvil</span>
            </div>
          )}
        </DashboardCard>

        <DashboardCard title="Límite alpha" eyebrow="Cuenta">
          <p className="text-5xl font-black tracking-[-0.06em] text-slate-950">{summary.ownedPlaces.length}<span className="text-xl text-slate-300">/{summary.maxOwnedPlaces}</span></p>
          <p className="mt-3 text-sm leading-6 text-slate-500">Lugares verificados disponibles en tu cuenta durante esta etapa.</p>
        </DashboardCard>
      </div>
    </div>
  )
}
