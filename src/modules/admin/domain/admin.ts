export interface AdminSummary {
  generatedAt: string
  users: {
    total: number
    newLast7Days: number
    clients: number
    explorers: number
    businesses: number
    verifiers: number
    admins: number
  }
  places: { total: number; claimed: number; permanentlyClosed: number }
  groups: { total: number }
  clubs: { total: number }
  events: TemporalMetrics
  routes: TemporalMetrics & { draft: number; cancelled: number }
  posts: { total: number; active: number; archived: number; newLast7Days: number }
  moderation: {
    openReports: number
    criticalReports: number
    pendingPlaceClaims: number
    pendingSupportRequests: number
  }
  engagement: { likes: number; comments: number; acceptedFriendships: number; placeVisits: number }
}

export interface TemporalMetrics {
  total: number
  scheduled: number
  inProgress: number
  completed: number
}

export type ReportStatus = 'submitted' | 'triaged' | 'in_review' | 'actioned' | 'dismissed' | 'duplicate'
export type ReportPriority = 'low' | 'normal' | 'high' | 'critical'

export interface ContentReport {
  id: string
  targetType: string
  targetId: string
  reasonCode: string
  reasonLabel: string
  details: string | null
  status: ReportStatus
  priority: ReportPriority
  source: string
  targetSnapshot: Record<string, unknown>
  reporterId: string
  reporterName: string
  assignedAdminId: string | null
  resolutionAction: string
  resolutionNotes: string | null
  createdAt: string
  updatedAt: string
}

export interface ReportPage {
  data: ContentReport[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PlaceClaimEvidence {
  id: string
  type: string
  url: string
  capturedAt: string | null
}

export interface PlaceClaimContact {
  id: string
  type: string
  value: string
  label: string | null
}

export interface PlaceClaim {
  id: string
  placeId: string
  placeName: string
  placeAddress: string | null
  claimantId: string
  claimantUsername: string
  status: string
  businessName: string | null
  fullName: string | null
  distanceToPlaceMeters: number | null
  gpsAccuracyMeters: number | null
  evidence: PlaceClaimEvidence[]
  contacts: PlaceClaimContact[]
  reviewerNote: string | null
  requestedEvidenceNote: string | null
  revision: number
  createdAt: string
  updatedAt: string
}

export interface BusinessSupportRequest {
  id: string
  requesterId: string
  requesterUsername: string
  requestedPlaceId: string | null
  requestedPlaceName: string | null
  requestType: string
  message: string
  status: string
  adminResponse: string | null
  createdAt: string
  updatedAt: string
}

export interface AdminRepository {
  getSummary(token: string): Promise<AdminSummary>
  listReports(token: string, query?: { status?: string; priority?: string; page?: number; limit?: number }): Promise<ReportPage>
  updateReport(token: string, reportId: string, update: Record<string, unknown>): Promise<ContentReport>
  listClaims(token: string, status?: string, limit?: number): Promise<PlaceClaim[]>
  updateClaim(token: string, claimId: string, update: Record<string, unknown>): Promise<PlaceClaim>
  listSupportRequests(token: string, status?: string, limit?: number): Promise<BusinessSupportRequest[]>
  updateSupportRequest(token: string, requestId: string, update: Record<string, unknown>): Promise<BusinessSupportRequest>
}
