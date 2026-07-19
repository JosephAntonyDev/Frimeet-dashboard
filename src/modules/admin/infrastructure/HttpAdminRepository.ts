import { apiRequest } from '../../../shared/api/httpClient'
import type {
  AdminRepository,
  AdminSummary,
  BusinessSupportRequest,
  ContentReport,
  PlaceClaim,
  ReportPage,
} from '../domain/admin'

type JsonRecord = Record<string, unknown>

function asRecord(value: unknown): JsonRecord {
  return typeof value === 'object' && value !== null ? (value as JsonRecord) : {}
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function optionalText(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null
}

function number(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function mapSummary(payload: unknown): AdminSummary {
  const dto = asRecord(payload)
  const users = asRecord(dto.users)
  const places = asRecord(dto.places)
  const groups = asRecord(dto.groups)
  const clubs = asRecord(dto.clubs)
  const events = asRecord(dto.events)
  const routes = asRecord(dto.routes)
  const posts = asRecord(dto.posts)
  const moderation = asRecord(dto.moderation)
  const engagement = asRecord(dto.engagement)
  return {
    generatedAt: text(dto.generated_at),
    users: {
      total: number(users.total), newLast7Days: number(users.new_last_7_days), clients: number(users.clients),
      explorers: number(users.explorers), businesses: number(users.businesses), verifiers: number(users.verifiers), admins: number(users.admins),
    },
    places: { total: number(places.total), claimed: number(places.claimed), permanentlyClosed: number(places.permanently_closed) },
    groups: { total: number(groups.total) },
    clubs: { total: number(clubs.total) },
    events: { total: number(events.total), scheduled: number(events.scheduled), inProgress: number(events.in_progress), completed: number(events.completed) },
    routes: {
      total: number(routes.total), scheduled: number(routes.scheduled), inProgress: number(routes.in_progress), completed: number(routes.completed),
      draft: number(routes.draft), cancelled: number(routes.cancelled),
    },
    posts: { total: number(posts.total), active: number(posts.active), archived: number(posts.archived), newLast7Days: number(posts.new_last_7_days) },
    moderation: {
      openReports: number(moderation.open_reports), criticalReports: number(moderation.critical_reports),
      pendingPlaceClaims: number(moderation.pending_place_claims), pendingSupportRequests: number(moderation.pending_support_requests),
    },
    engagement: {
      likes: number(engagement.likes), comments: number(engagement.comments),
      acceptedFriendships: number(engagement.accepted_friendships), placeVisits: number(engagement.place_visits),
    },
  }
}

function mapReport(value: unknown): ContentReport {
  const dto = asRecord(value)
  return {
    id: text(dto.id), targetType: text(dto.target_type), targetId: text(dto.target_id), reasonCode: text(dto.reason_code),
    reasonLabel: text(dto.reason_label, 'Motivo sin etiqueta'), details: optionalText(dto.details),
    status: text(dto.status, 'submitted') as ContentReport['status'], priority: text(dto.priority, 'normal') as ContentReport['priority'],
    source: text(dto.source), targetSnapshot: asRecord(dto.target_snapshot), reporterId: text(dto.reporter_id),
    reporterName: text(dto.reporter_name, 'Usuario'), assignedAdminId: optionalText(dto.assigned_admin_id),
    resolutionAction: text(dto.resolution_action, 'none'), resolutionNotes: optionalText(dto.resolution_notes),
    createdAt: text(dto.created_at), updatedAt: text(dto.updated_at),
  }
}

function mapClaim(value: unknown): PlaceClaim {
  const dto = asRecord(value)
  const evidence = Array.isArray(dto.evidence) ? dto.evidence.map((item) => {
    const row = asRecord(item)
    return { id: text(row.id), type: text(row.type), url: text(row.url), capturedAt: optionalText(row.captured_at) }
  }) : []
  const contacts = Array.isArray(dto.contacts) ? dto.contacts.map((item) => {
    const row = asRecord(item)
    return { id: text(row.id), type: text(row.type), value: text(row.value), label: optionalText(row.label) }
  }) : []
  return {
    id: text(dto.id), placeId: text(dto.place_id), placeName: text(dto.place_name, 'Lugar sin nombre'), placeAddress: optionalText(dto.place_address),
    claimantId: text(dto.claimant_id), claimantUsername: text(dto.claimant_username, 'Usuario'), status: text(dto.status),
    businessName: optionalText(dto.business_name), fullName: optionalText(dto.full_name),
    distanceToPlaceMeters: typeof dto.distance_to_place_meters === 'number' ? dto.distance_to_place_meters : null,
    gpsAccuracyMeters: typeof dto.gps_accuracy_meters === 'number' ? dto.gps_accuracy_meters : null,
    evidence, contacts, reviewerNote: optionalText(dto.reviewer_note), requestedEvidenceNote: optionalText(dto.requested_evidence_note),
    revision: number(dto.revision), createdAt: text(dto.created_at), updatedAt: text(dto.updated_at),
  }
}

function mapSupportRequest(value: unknown): BusinessSupportRequest {
  const dto = asRecord(value)
  return {
    id: text(dto.id), requesterId: text(dto.requester_id), requesterUsername: text(dto.requester_username, 'Negocio'),
    requestedPlaceId: optionalText(dto.requested_place_id), requestedPlaceName: optionalText(dto.requested_place_name),
    requestType: text(dto.request_type), message: text(dto.message), status: text(dto.status), adminResponse: optionalText(dto.admin_response),
    createdAt: text(dto.created_at), updatedAt: text(dto.updated_at),
  }
}

function queryString(query: Record<string, string | number | undefined>) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value))
  })
  const serialized = params.toString()
  return serialized ? `?${serialized}` : ''
}

export class HttpAdminRepository implements AdminRepository {
  async getSummary(token: string) {
    return mapSummary(await apiRequest('/admin/dashboard/summary', { token }))
  }

  async listReports(token: string, query: { status?: string; priority?: string; page?: number; limit?: number } = {}): Promise<ReportPage> {
    const payload = asRecord(await apiRequest(`/reports/admin${queryString(query)}`, { token }))
    return {
      data: Array.isArray(payload.data) ? payload.data.map(mapReport) : [], page: number(payload.page), limit: number(payload.limit),
      total: number(payload.total), totalPages: number(payload.total_pages),
    }
  }

  async updateReport(token: string, reportId: string, update: Record<string, unknown>) {
    const payload = asRecord(await apiRequest(`/reports/admin/${reportId}`, { method: 'PATCH', token, body: update }))
    return mapReport(payload.data)
  }

  async listClaims(token: string, status = '', limit = 50) {
    const payload = asRecord(await apiRequest(`/admin/business/place-claims${queryString({ status, limit })}`, { token }))
    return Array.isArray(payload.data) ? payload.data.map(mapClaim) : []
  }

  async updateClaim(token: string, claimId: string, update: Record<string, unknown>) {
    return mapClaim(await apiRequest(`/admin/business/place-claims/${claimId}`, { method: 'PATCH', token, body: update }))
  }

  async listSupportRequests(token: string, status = '', limit = 50) {
    const payload = asRecord(await apiRequest(`/admin/business/support-requests${queryString({ status, limit })}`, { token }))
    return Array.isArray(payload.data) ? payload.data.map(mapSupportRequest) : []
  }

  async updateSupportRequest(token: string, requestId: string, update: Record<string, unknown>) {
    return mapSupportRequest(await apiRequest(`/admin/business/support-requests/${requestId}`, { method: 'PATCH', token, body: update }))
  }
}

export const adminRepository = new HttpAdminRepository()
