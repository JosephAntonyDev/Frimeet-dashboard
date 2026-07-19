import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, ChevronLeft, ChevronRight, Eye, Flag, RefreshCw, ShieldCheck } from 'lucide-react'
import type { AsyncState } from '../../../../shared/types/asyncState'
import { useAuth } from '../../../auth/presentation/useAuth'
import type { ContentReport, ReportPage } from '../../domain/admin'
import { adminRepository } from '../../infrastructure/HttpAdminRepository'
import { AdminActionButton, AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, StatusPill } from './AdminShared'

const dateTime = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
const targetLabels: Record<string, string> = { post: 'Publicación', place_post: 'Publicación de lugar', review: 'Reseña', user: 'Usuario', group: 'Grupo', club: 'Club', event: 'Evento', place: 'Lugar', route: 'Ruta' }

function snapshotTitle(report: ContentReport) {
  const snapshot = report.targetSnapshot
  for (const key of ['name', 'title', 'username', 'description']) {
    if (typeof snapshot[key] === 'string' && snapshot[key]) return String(snapshot[key])
  }
  return `${targetLabels[report.targetType] ?? report.targetType} · ${report.targetId.slice(0, 8)}`
}

export function AdminReportsQueue() {
  const { session } = useAuth()
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [page, setPage] = useState(1)
  const [state, setState] = useState<AsyncState<ReportPage>>({ status: 'loading' })
  const [selected, setSelected] = useState<ContentReport | null>(null)
  const [mode, setMode] = useState<'dismiss' | 'action' | null>(null)
  const [notes, setNotes] = useState('')
  const [resolutionAction, setResolutionAction] = useState('content_hidden')
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const load = useCallback((targetPage: number) => {
    setState({ status: 'loading' })
    adminRepository.listReports(session.accessToken, { status, priority, page: targetPage, limit: 12 }).then(
      (data) => setState({ status: 'success', data }),
      (cause: unknown) => setState({ status: 'error', message: cause instanceof Error ? cause.message : 'No pudimos cargar los reportes.' }),
    )
  }, [priority, session.accessToken, status])

  useEffect(() => { setPage(1); load(1) }, [load])

  async function markInReview(report: ContentReport) {
    setSavingId(report.id); setError('')
    try {
      await adminRepository.updateReport(session.accessToken, report.id, { status: 'in_review', assigned_admin_id: session.user.id, resolution_action: 'none' })
      load(page)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el reporte.') } finally { setSavingId(null) }
  }

  async function submitResolution() {
    if (!selected || !mode) return
    if (notes.trim().length < 4) { setError('Agrega una nota breve para dejar constancia de la decisión.'); return }
    setSavingId(selected.id); setError('')
    try {
      await adminRepository.updateReport(session.accessToken, selected.id, mode === 'dismiss'
        ? { status: 'dismissed', resolution_action: 'none', resolution_notes: notes.trim() }
        : { status: 'actioned', resolution_action: resolutionAction, resolution_notes: notes.trim() })
      setSelected(null); setMode(null); setNotes(''); load(page)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo resolver el reporte.') } finally { setSavingId(null) }
  }

  return <div>
    <AdminPageHeader eyebrow="Confianza y seguridad" title="Reportes de la comunidad" description="Clasifica cada caso, revisa el contexto conservado y documenta cualquier acción aplicada." action={<button type="button" onClick={() => load(page)} className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600"><RefreshCw className="size-4" /> Actualizar</button>} />

    <div className="mb-5 flex flex-col gap-3 rounded-[20px] border border-slate-200 bg-white p-3 sm:flex-row">
      <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold outline-none focus:border-[#f72f85]"><option value="">Todos los estados</option><option value="submitted">Nuevos</option><option value="triaged">Clasificados</option><option value="in_review">En revisión</option><option value="actioned">Acción aplicada</option><option value="dismissed">Descartados</option></select>
      <select value={priority} onChange={(event) => setPriority(event.target.value)} className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold outline-none focus:border-[#f72f85]"><option value="">Todas las prioridades</option><option value="critical">Crítica</option><option value="high">Alta</option><option value="normal">Normal</option><option value="low">Baja</option></select>
    </div>

    {error && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>}
    {state.status === 'loading' && <AdminLoading label="Consultando reportes" />}
    {state.status === 'error' && <div className="rounded-[24px] bg-red-50 p-8 text-center text-sm font-bold text-red-700">{state.message}</div>}
    {state.status === 'success' && state.data.data.length === 0 && <AdminEmptyState title="Bandeja sin reportes" description="No hay casos que coincidan con los filtros seleccionados." />}
    {state.status === 'success' && state.data.data.length > 0 && <>
      <div className="grid gap-4 xl:grid-cols-2">{state.data.data.map((report) => <article key={report.id} className="rounded-[22px] border border-slate-200/80 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><span className={`grid size-11 place-items-center rounded-2xl ${report.priority === 'critical' ? 'bg-red-50 text-red-600' : 'bg-[#fff0f6] text-[#f72f85]'}`}><Flag className="size-5" /></span><div><p className="text-xs font-black uppercase tracking-wider text-slate-400">{targetLabels[report.targetType] ?? report.targetType}</p><h2 className="mt-1 line-clamp-1 font-black text-slate-900">{snapshotTitle(report)}</h2></div></div><div className="flex gap-2"><StatusPill value={report.priority} /><StatusPill value={report.status} /></div></div><div className="mt-5 rounded-2xl bg-slate-50 p-4"><p className="text-sm font-extrabold text-slate-800">{report.reasonLabel}</p><p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{report.details || 'El usuario no agregó detalles adicionales.'}</p></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400"><span>Reportó @{report.reporterName}</span><span>{dateTime.format(new Date(report.createdAt))}</span></div><div className="mt-5 flex flex-wrap gap-2"><AdminActionButton tone="light" onClick={() => setSelected(report)}><Eye className="size-4" /> Ver contexto</AdminActionButton>{!['actioned', 'dismissed', 'duplicate'].includes(report.status) && <><AdminActionButton onClick={() => markInReview(report)} loading={savingId === report.id}><ShieldCheck className="size-4" /> Tomar</AdminActionButton><AdminActionButton tone="danger" onClick={() => { setSelected(report); setMode('dismiss'); setNotes('') }}>Descartar</AdminActionButton></>}</div></article>)}</div>
      <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3"><p className="text-xs font-bold text-slate-400">{state.data.total} reportes · página {state.data.page} de {Math.max(1, state.data.totalPages)}</p><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => { const next = page - 1; setPage(next); load(next) }} className="grid size-10 place-items-center rounded-xl bg-slate-100 disabled:opacity-40"><ChevronLeft className="size-5" /></button><button type="button" disabled={page >= state.data.totalPages} onClick={() => { const next = page + 1; setPage(next); load(next) }} className="grid size-10 place-items-center rounded-xl bg-slate-100 disabled:opacity-40"><ChevronRight className="size-5" /></button></div></div>
    </>}

    {selected && <AdminDialog title={snapshotTitle(selected)} description={`${targetLabels[selected.targetType] ?? selected.targetType} reportado por @${selected.reporterName}`} onClose={() => { setSelected(null); setMode(null); setError('') }} footer={mode ? <><AdminActionButton tone="light" onClick={() => setMode(null)}>Cancelar</AdminActionButton><AdminActionButton tone={mode === 'dismiss' ? 'danger' : 'pink'} loading={savingId === selected.id} onClick={submitResolution}>{mode === 'dismiss' ? 'Confirmar descarte' : 'Aplicar acción'}</AdminActionButton></> : undefined}>
      <div className="flex flex-wrap gap-2"><StatusPill value={selected.priority} /><StatusPill value={selected.status} /></div><div className="mt-5 rounded-2xl bg-slate-50 p-4"><p className="text-sm font-black">{selected.reasonLabel}</p><p className="mt-2 text-sm leading-6 text-slate-500">{selected.details || 'Sin detalles adicionales.'}</p></div><div className="mt-5"><p className="text-xs font-black uppercase tracking-wider text-slate-400">Instantánea preservada</p><pre className="mt-2 max-h-48 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-5 text-white/70">{JSON.stringify(selected.targetSnapshot, null, 2)}</pre></div>{!mode && !['actioned', 'dismissed', 'duplicate'].includes(selected.status) && <div className="mt-5 flex flex-wrap gap-2"><AdminActionButton tone="danger" onClick={() => setMode('dismiss')}>Descartar reporte</AdminActionButton><AdminActionButton tone="pink" onClick={() => setMode('action')}>Aplicar acción</AdminActionButton></div>}{mode && <div className="mt-5 space-y-4">{mode === 'action' && <label className="block text-sm font-bold text-slate-700">Acción aplicada<select value={resolutionAction} onChange={(event) => setResolutionAction(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-[#f72f85]"><option value="warning">Advertencia</option><option value="content_hidden">Ocultar contenido</option><option value="content_removed">Eliminar contenido</option><option value="data_corrected">Corregir datos</option><option value="account_restricted">Restringir cuenta</option><option value="account_suspended">Suspender cuenta</option><option value="account_banned">Bloquear cuenta</option></select></label>}<label className="block text-sm font-bold text-slate-700">Nota de resolución<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 outline-none focus:border-[#f72f85]" placeholder="Explica brevemente la decisión..." /></label>{error && <p className="text-sm font-bold text-red-600"><AlertTriangle className="mr-1 inline size-4" />{error}</p>}</div>}
    </AdminDialog>}
  </div>
}
