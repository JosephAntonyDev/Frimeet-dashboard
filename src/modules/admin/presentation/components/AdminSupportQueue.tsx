import { useCallback, useEffect, useState } from 'react'
import { Building2, CheckCircle2, Clock3, MessageSquareText, RefreshCw, ShieldCheck, XCircle } from 'lucide-react'
import type { AsyncState } from '../../../../shared/types/asyncState'
import { useAuth } from '../../../auth/presentation/useAuth'
import type { BusinessSupportRequest } from '../../domain/admin'
import { adminRepository } from '../../infrastructure/HttpAdminRepository'
import {
  AdminActionButton,
  AdminDialog,
  AdminEmptyState,
  AdminLoading,
  AdminPageHeader,
  StatusPill,
} from './AdminShared'

const dateTime = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })

export function AdminSupportQueue() {
  const { session } = useAuth()
  const [filter, setFilter] = useState('')
  const [state, setState] = useState<AsyncState<BusinessSupportRequest[]>>({ status: 'loading' })
  const [selected, setSelected] = useState<BusinessSupportRequest | null>(null)
  const [decision, setDecision] = useState<'resolved' | 'rejected' | null>(null)
  const [response, setResponse] = useState('')
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setState({ status: 'loading' })
    setError('')
    adminRepository.listSupportRequests(session.accessToken, filter, 100).then(
      (data) => setState({ status: 'success', data }),
      (cause: unknown) => setState({
        status: 'error',
        message: cause instanceof Error ? cause.message : 'No pudimos cargar las solicitudes adicionales.',
      }),
    )
  }, [filter, session.accessToken])

  useEffect(() => { load() }, [load])

  async function takeRequest(request: BusinessSupportRequest) {
    setSavingId(request.id)
    setError('')
    try {
      await adminRepository.updateSupportRequest(session.accessToken, request.id, { status: 'in_review' })
      load()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo tomar la solicitud.')
    } finally {
      setSavingId(null)
    }
  }

  async function submitDecision() {
    if (!selected || !decision) return
    if (response.trim().length < 8) {
      setError('Escribe una respuesta para el negocio de al menos 8 caracteres.')
      return
    }
    setSavingId(selected.id)
    setError('')
    try {
      await adminRepository.updateSupportRequest(session.accessToken, selected.id, {
        status: decision,
        admin_response: response.trim(),
      })
      setSelected(null)
      setDecision(null)
      setResponse('')
      load()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar la respuesta.')
    } finally {
      setSavingId(null)
    }
  }

  function openRequest(request: BusinessSupportRequest) {
    setSelected(request)
    setDecision(null)
    setResponse(request.adminResponse ?? '')
    setError('')
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Frimeet para Negocios"
        title="Solicitudes para otro lugar"
        description="Atiende a negocios que alcanzaron el límite alpha y necesitan autorización para reclamar un segundo establecimiento."
        action={(
          <button type="button" onClick={load} className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600 transition hover:bg-slate-50">
            <RefreshCw className="size-4" /> Actualizar
          </button>
        )}
      />

      <div className="mb-5 rounded-[20px] border border-slate-200 bg-white p-3">
        <select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold outline-none focus:border-[#f72f85]">
          <option value="">Todos los estados</option>
          <option value="submitted">Nuevas</option>
          <option value="in_review">En revisión</option>
          <option value="resolved">Resueltas</option>
          <option value="rejected">Rechazadas</option>
        </select>
      </div>

      {error && !selected && <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>}
      {state.status === 'loading' && <AdminLoading label="Cargando solicitudes" />}
      {state.status === 'error' && (
        <div className="rounded-[24px] bg-red-50 p-8 text-center">
          <p className="text-sm font-bold text-red-700">{state.message}</p>
          <button type="button" onClick={load} className="mt-4 rounded-xl bg-red-100 px-4 py-2 text-xs font-black text-red-700">Reintentar</button>
        </div>
      )}
      {state.status === 'success' && state.data.length === 0 && (
        <AdminEmptyState title="Bandeja al día" description="No existen solicitudes adicionales que coincidan con este filtro." />
      )}
      {state.status === 'success' && state.data.length > 0 && (
        <div className="grid gap-4 xl:grid-cols-2">
          {state.data.map((request) => (
            <article key={request.id} className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-[0_16px_40px_-34px_rgba(15,23,42,.4)]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#fff0f6] text-[#f72f85]"><Building2 className="size-5" /></span>
                  <div className="min-w-0">
                    <p className="truncate text-base font-black text-slate-950">@{request.requesterUsername}</p>
                    <p className="mt-1 truncate text-xs font-semibold text-slate-400">{request.requestedPlaceName ?? 'Lugar todavía no especificado'}</p>
                  </div>
                </div>
                <StatusPill value={request.status} />
              </div>
              <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-600">{request.message}</p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-400">
                <Clock3 className="size-4" /> {dateTime.format(new Date(request.createdAt))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <AdminActionButton tone="light" onClick={() => openRequest(request)}><MessageSquareText className="size-4" /> Ver mensaje</AdminActionButton>
                {request.status === 'submitted' && (
                  <AdminActionButton onClick={() => takeRequest(request)} loading={savingId === request.id}><ShieldCheck className="size-4" /> Tomar solicitud</AdminActionButton>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <AdminDialog
          title={`Solicitud de @${selected.requesterUsername}`}
          description={selected.requestedPlaceName ? `Desea gestionar ${selected.requestedPlaceName}` : 'Solicitud para ampliar su límite de lugares'}
          onClose={() => { setSelected(null); setDecision(null); setResponse(''); setError('') }}
          footer={decision ? (
            <>
              <AdminActionButton tone="light" onClick={() => setDecision(null)}>Volver</AdminActionButton>
              <AdminActionButton tone={decision === 'rejected' ? 'danger' : 'pink'} loading={savingId === selected.id} onClick={submitDecision}>
                Enviar respuesta
              </AdminActionButton>
            </>
          ) : undefined}
        >
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill value={selected.status} />
            <span className="text-xs font-bold text-slate-400">{dateTime.format(new Date(selected.createdAt))}</span>
          </div>
          <div className="mt-5 rounded-2xl bg-slate-50 p-5">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Mensaje del negocio</p>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{selected.message}</p>
          </div>
          {selected.requestedPlaceName && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-orange-50 text-orange-600"><Building2 className="size-5" /></span>
              <div><p className="text-xs font-bold text-slate-400">Lugar solicitado</p><p className="mt-1 text-sm font-black text-slate-900">{selected.requestedPlaceName}</p></div>
            </div>
          )}
          {selected.adminResponse && !decision && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-black uppercase tracking-wider text-emerald-700">Respuesta enviada</p>
              <p className="mt-2 text-sm leading-6 text-emerald-900">{selected.adminResponse}</p>
            </div>
          )}
          {!decision && !['resolved', 'rejected'].includes(selected.status) && (
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <AdminActionButton tone="pink" onClick={() => setDecision('resolved')}><CheckCircle2 className="size-4" /> Autorizar / resolver</AdminActionButton>
              <AdminActionButton tone="danger" onClick={() => setDecision('rejected')}><XCircle className="size-4" /> Rechazar solicitud</AdminActionButton>
            </div>
          )}
          {decision && (
            <div className="mt-6">
              <label className="text-sm font-bold text-slate-700">
                Respuesta que recibirá el negocio
                <textarea
                  value={response}
                  onChange={(event) => setResponse(event.target.value)}
                  rows={5}
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm leading-6 outline-none focus:border-[#f72f85]"
                  placeholder={decision === 'resolved' ? 'Explica la autorización y el siguiente paso...' : 'Explica por qué no es posible autorizarlo todavía...'}
                />
              </label>
              {error && <p className="mt-2 text-sm font-bold text-red-600">{error}</p>}
            </div>
          )}
        </AdminDialog>
      )}
    </div>
  )
}
