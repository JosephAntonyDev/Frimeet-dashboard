export interface BusinessOwnedPlace {
  id: string
  name: string
  address: string | null
  primaryMediaUrl: string | null
}

export interface BusinessClaim {
  id: string
  placeId: string
  placeName: string
  status: string
  requestedEvidenceNote: string | null
  updatedAt: string
}

export interface BusinessSummary {
  role: string
  accountStatus: string
  maxOwnedPlaces: number
  ownedPlaces: BusinessOwnedPlace[]
  claims: BusinessClaim[]
  canClaimAnotherPlace: boolean
}

export interface PlacePost {
  id: string
  description: string | null
  rating: number | null
  commentCount: number
  likeCount: number
  createdAt: string
  mediaUrl: string | null
  authorName: string
  authorAvatarUrl: string | null
}

export interface PlaceDetails {
  id: string
  name: string
  description: string | null
  address: string | null
  primaryMediaUrl: string | null
  coverMediaUrl: string | null
  avgRating: number
  totalReviews: number
  stats: {
    mediaCount: number
    postCount: number
    reviewCount: number
    favoriteCount: number
    visitCount: number
  }
  posts: PlacePost[]
}

export interface BusinessDashboardData {
  summary: BusinessSummary
  place: PlaceDetails | null
}

export interface BusinessRepository {
  getDashboard(accessToken: string): Promise<BusinessDashboardData>
}

export interface WeeklyPerformancePoint {
  day: string
  visits: number
  interactions: number
}

export interface PeakHourPoint {
  day: number
  hour: number
  visitors: number
}

export interface AudiencePoint {
  segment: string
  under18: number
  from18to24: number
  from25to34: number
  over35: number
}

export interface PreviewAnalytics {
  weekly: WeeklyPerformancePoint[]
  peakHours: PeakHourPoint[]
  audience: AudiencePoint[]
}
