import { useCallback, useEffect, useState } from 'react'
import { Camera, CheckCircle2, MapPin, RefreshCw, ShieldCheck, UserRound, XCircle } from 'lucide-react'
import type { AsyncState } from '../../../../shared/types/asyncState'
import { useAuth } from '../../../auth/presentation/useAuth'
import type { PlaceClaim } from '../../domain/admin'
import { adminRepository } from '../../infrastructure/HttpAdminRepository'
import { AdminActionButton, AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, StatusPill } from './AdminShared'

const dateTime = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
const evidenceLabels: Record<string, string> = { open_frontage: 'Fachada abierta', closed_frontage: 'Fachada cerrada', inside_closed: 'Interior cerrado', claimant_selfie: 'Selfie responsable', additional: 'Evidencia adicional' }

export function AdminClaimsQueue() {
  const { session } = useAuth()
  const [filter, setFilter] = useState('')
  const [state, setState] = useState<AsyncState<PlaceClaim[]>>({ status: 'loading' })
  const [selected, setSelected] = useState<PlaceClaim | null>(null)
  const [mode, setMode] = useState<'approved' | 'rejected' | 'needs_more_info' | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setState({ status: 'loading' })
    adminRepository.listClaims(session.accessToken, filter, 100).then(
      (data) => setState({ status: 'success', data }),
      (cause: unknown) => setState({ status: 'error', message: cause instanceof Error ? cause.message : 'No pudimos cargar las reclamaciones.' }),
    )
  }, [filter, session.accessToken])
  useEffect(() => { load() }, [load])

  async function setInReview(claim: PlaceClaim) {
    setSaving(true); setError('')
    try { await adminRepository.updateClaim(session.accessToken, claim.id, { status: 'in_review' }); load() }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo actualizar la reclamación.') }
    finally { setSaving(false) }
  }

  async function submit() {
    if (!selected || !mode) return
    if ((mode === 'rejected' || mode === 'needs_more_info') && note.trim().length < 8) { setError('Explica el motivo con al menos 8 caracteres.'); return }
    setSaving(true); setError('')
    try {
      await adminRepository.updateClaim(session.accessToken, selected.id, {
        status: mode,
        reviewer_note: note.trim() || undefined,
        requested_evidence_note: mode === 'needs_more_info' ? note.trim() : undefined,
      })
      setSelected(null); setMode(null); setNote(''); load()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo completar la revisión.') }
    finally { setSaving(false) }
  }

  return <div>
    <AdminPageHeader eyebrow="Frimeet para Negocios" title="Reclamaciones de lugares" description="Compara ubicación, identidad, contacto y evidencia fotográfica antes de otorgar la administración de un lugar." action={<button type="button" onClick={load} className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600"><RefreshCw className="size-4" /> Actualizar</button>} />
    <div className="mb-5 rounded-[20px] border border-slate-200 bg-white p-3"><select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold outline-none focus:border-[#f72f85]"><option value="">Todos los estados</option><option value="pending">Pendientes</option><option value="in_review">En revisión</option><option value="needs_more_info">Falta información</option><option value="approved">Aprobadas</option><option value="rejected">Rechazadas</option></select></div>
    {error && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>}
    {state.status === 'loading' && <AdminLoading label="Cargando evidencias" />}
    {state.status === 'error' && <div className="rounded-[24px] bg-red-50 p-8 text-center text-sm font-bold text-red-700">{state.message}</div>}
    {state.status === 'success' && state.data.length === 0 && <AdminEmptyState title="Sin reclamaciones" description="No existen solicitudes que coincidan con este filtro." />}
    {state.status === 'success' && state.data.length > 0 && <div className="grid gap-4 xl:grid-cols-2">{state.data.map((claim) => <article key={claim.id} className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white"><div className="grid grid-cols-4 gap-1 bg-slate-100">{claim.evidence.slice(0, 4).map((item) => <div key={item.id || item.type} className="aspect-square overflow-hidden bg-slate-200"><img src={item.url} alt={evidenceLabels[item.type] ?? 'Evidencia'} className="size-full object-cover" /></div>)}{claim.evidence.length === 0 && <div className="col-span-4 grid h-28 place-items-center"><Camera className="size-7 text-slate-300" /></div>}</div><div className="p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wider text-[#f72f85]">Revisión {claim.revision}</p><h2 className="mt-1 text-lg font-black text-slate-950">{claim.businessName || claim.placeName}</h2><p className="mt-1 text-sm font-semibold text-slate-500">{claim.placeName}</p></div><StatusPill value={claim.status} /></div><div className="mt-4 grid gap-2 text-xs text-slate-500 sm:grid-cols-2"><p className="flex items-center gap-2"><UserRound className="size-4 text-slate-400" /> @{claim.claimantUsername}</p><p className="flex items-center gap-2"><MapPin className="size-4 text-slate-400" /> {claim.distanceToPlaceMeters !== null ? `${Math.round(claim.distanceToPlaceMeters)} m del lugar` : 'Distancia no disponible'}</p></div><p className="mt-4 text-xs text-slate-400">Enviada {dateTime.format(new Date(claim.createdAt))}</p><div className="mt-5 flex flex-wrap gap-2"><AdminActionButton tone="light" onClick={() => setSelected(claim)}>Ver expediente</AdminActionButton>{!['approved', 'rejected'].includes(claim.status) && <AdminActionButton onClick={() => setInReview(claim)} loading={saving}><ShieldCheck className="size-4" /> Tomar revisión</AdminActionButton>}</div></div></article>)}</div>}

    {selected && <AdminDialog title={selected.businessName || selected.placeName} description={`Solicitud de @${selected.claimantUsername} para ${selected.placeName}`} onClose={() => { setSelected(null); setMode(null); setNote(''); setError('') }} footer={mode ? <><AdminActionButton tone="light" onClick={() => setMode(null)}>Cancelar</AdminActionButton><AdminActionButton tone={mode === 'rejected' ? 'danger' : mode === 'approved' ? 'pink' : 'dark'} loading={saving} onClick={submit}>Confirmar decisión</AdminActionButton></> : undefined}>
      <div className="flex flex-wrap items-center gap-2"><StatusPill value={selected.status} /><span className="text-xs font-bold text-slate-400">Revisión {selected.revision}</span></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-slate-50 p-4"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Responsable</p><p className="mt-2 text-sm font-black">{selected.fullName || 'Sin nombre completo'}</p><p className="mt-1 text-xs text-slate-500">@{selected.claimantUsername}</p></div><div className="rounded-2xl bg-slate-50 p-4"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Validación GPS</p><p className="mt-2 text-sm font-black">{selected.distanceToPlaceMeters !== null ? `${Math.round(selected.distanceToPlaceMeters)} metros` : 'Sin distancia'}</p><p className="mt-1 text-xs text-slate-500">Precisión: {selected.gpsAccuracyMeters !== null ? `${Math.round(selected.gpsAccuracyMeters)} m` : 'no disponible'}</p></div></div>{selected.placeAddress && <p className="mt-4 flex gap-2 rounded-2xl border border-slate-200 p-4 text-sm leading-6 text-slate-500"><MapPin className="mt-0.5 size-4 shrink-0 text-[#f72f85]" />{selected.placeAddress}</p>}<div className="mt-5"><p className="text-xs font-black uppercase tracking-wider text-slate-400">Evidencia</p><div className="mt-3 grid grid-cols-2 gap-3">{selected.evidence.map((item) => <a key={item.id || item.type} href={item.url} target="_blank" rel="noreferrer" className="group overflow-hidden rounded-2xl border border-slate-200"><img src={item.url} alt={evidenceLabels[item.type] ?? 'Evidencia'} className="aspect-square w-full object-cover transition group-hover:scale-105" /><p className="p-2 text-center text-[11px] font-bold text-slate-600">{evidenceLabels[item.type] ?? item.type}</p></a>)}</div></div><div className="mt-5"><p className="text-xs font-black uppercase tracking-wider text-slate-400">Contactos aportados</p>{selected.contacts.length ? <div className="mt-2 space-y-2">{selected.contacts.map((contact) => <p key={contact.id || `${contact.type}-${contact.value}`} className="rounded-xl bg-slate-50 px-3 py-2 text-sm"><span className="font-black capitalize">{contact.type}:</span> {contact.value}</p>)}</div> : <p className="mt-2 text-sm text-slate-400">No agregó contactos opcionales.</p>}</div>{!mode && !['approved', 'rejected'].includes(selected.status) && <div className="mt-6 grid gap-2 sm:grid-cols-3"><AdminActionButton tone="pink" onClick={() => setMode('approved')}><CheckCircle2 className="size-4" /> Aprobar</AdminActionButton><AdminActionButton tone="light" onClick={() => setMode('needs_more_info')}>Pedir evidencia</AdminActionButton><AdminActionButton tone="danger" onClick={() => setMode('rejected')}><XCircle className="size-4" /> Rechazar</AdminActionButton></div>}{mode && <div className="mt-6"><label className="text-sm font-bold text-slate-700">{mode === 'needs_more_info' ? '¿Qué evidencia adicional hace falta?' : 'Nota de revisión'}<textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 outline-none focus:border-[#f72f85]" placeholder={mode === 'approved' ? 'Comentario opcional...' : 'Documenta claramente el motivo...'} /></label>{error && <p className="mt-2 text-sm font-bold text-red-600">{error}</p>}</div>}
    </AdminDialog>}
  </div>
}
