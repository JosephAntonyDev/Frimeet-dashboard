import { apiRequest } from '../../../shared/api/httpClient'
import type {
  BusinessClaim,
  BusinessDashboardData,
  BusinessOwnedPlace,
  BusinessRepository,
  BusinessSummary,
  PlaceDetails,
  PlacePost,
} from '../domain/business'

interface BusinessSummaryDto {
  role: string
  account_status: string
  max_owned_places: number
  owned_places: Array<{ id: string; name: string; address?: string; primary_media_url?: string }>
  claims: Array<{
    id: string
    place_id: string
    place_name?: string
    status: string
    requested_evidence_note?: string
    updated_at: string
  }>
  can_claim_another_place: boolean
}

interface PlaceDetailsDto {
  place: {
    id: string
    name: string
    description: string | null
    address: string | null
    avg_rating: number
    total_reviews: number
  }
  primary_media_url: string | null
  cover_media_url: string | null
  stats: {
    media_count: number
    post_count: number
    review_count: number
    favorite_count: number
    visit_count: number
  }
  posts: {
    data: Array<{
      id: string
      description: string | null
      rating: number | null
      comment_count: number
      like_count: number | null
      created_at: string
      media: Array<{ url: string; position: number }>
      author: { display_name: string; avatar_url?: string }
    }>
  }
}

function mapOwnedPlace(dto: BusinessSummaryDto['owned_places'][number]): BusinessOwnedPlace {
  return {
    id: dto.id,
    name: dto.name,
    address: dto.address ?? null,
    primaryMediaUrl: dto.primary_media_url ?? null,
  }
}

function mapClaim(dto: BusinessSummaryDto['claims'][number]): BusinessClaim {
  return {
    id: dto.id,
    placeId: dto.place_id,
    placeName: dto.place_name ?? 'Lugar por verificar',
    status: dto.status,
    requestedEvidenceNote: dto.requested_evidence_note ?? null,
    updatedAt: dto.updated_at,
  }
}

function mapSummary(dto: BusinessSummaryDto): BusinessSummary {
  return {
    role: dto.role,
    accountStatus: dto.account_status,
    maxOwnedPlaces: dto.max_owned_places,
    ownedPlaces: dto.owned_places.map(mapOwnedPlace),
    claims: dto.claims.map(mapClaim),
    canClaimAnotherPlace: dto.can_claim_another_place,
  }
}

function mapPost(dto: PlaceDetailsDto['posts']['data'][number]): PlacePost {
  const media = [...dto.media].sort((a, b) => a.position - b.position)
  return {
    id: dto.id,
    description: dto.description,
    rating: dto.rating,
    commentCount: dto.comment_count,
    likeCount: dto.like_count ?? 0,
    createdAt: dto.created_at,
    mediaUrl: media[0]?.url ?? null,
    authorName: dto.author.display_name,
    authorAvatarUrl: dto.author.avatar_url ?? null,
  }
}

function mapPlace(dto: PlaceDetailsDto): PlaceDetails {
  return {
    id: dto.place.id,
    name: dto.place.name,
    description: dto.place.description,
    address: dto.place.address,
    primaryMediaUrl: dto.primary_media_url,
    coverMediaUrl: dto.cover_media_url,
    avgRating: dto.place.avg_rating,
    totalReviews: dto.place.total_reviews,
    stats: {
      mediaCount: dto.stats.media_count,
      postCount: dto.stats.post_count,
      reviewCount: dto.stats.review_count,
      favoriteCount: dto.stats.favorite_count,
      visitCount: dto.stats.visit_count,
    },
    posts: dto.posts.data.map(mapPost),
  }
}

export class HttpBusinessRepository implements BusinessRepository {
  async getDashboard(accessToken: string): Promise<BusinessDashboardData> {
    const summaryDto = await apiRequest<BusinessSummaryDto>('/business/me', { token: accessToken })
    const summary = mapSummary(summaryDto)
    const activePlace = summary.ownedPlaces[0]

    if (!activePlace) return { summary, place: null }

    const placeDto = await apiRequest<PlaceDetailsDto>(`/places/${activePlace.id}/details`, { token: accessToken })
    return { summary, place: mapPlace(placeDto) }
  }
}

export const businessRepository = new HttpBusinessRepository()
