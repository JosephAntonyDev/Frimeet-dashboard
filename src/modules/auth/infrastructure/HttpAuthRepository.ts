import { ApiError, apiRequest } from '../../../shared/api/httpClient'
import type { AuthRepository, AuthSession, DashboardRole, LoginCredentials } from '../domain/auth'

interface AuthResponseDto {
  user: {
    id: string
    username: string
    full_name: string
    avatar_url: string | null
    email: string
    role: string
  }
  access_token: string
  refresh_token: string
  access_expires_in: number
  refresh_expires_at: string
  session_id: string
}

interface RefreshResponseDto {
  access_token: string
  refresh_token: string
  access_expires_in: number
  refresh_expires_at: string
  session_id: string
}

function requireDashboardRole(role: string): DashboardRole {
  if (role === 'negocio' || role === 'admin') return role
  throw new ApiError('Este panel está disponible únicamente para cuentas de negocio y administradores.', 403)
}

function accessExpiration(seconds: number) {
  return new Date(Date.now() + seconds * 1000).toISOString()
}

export class HttpAuthRepository implements AuthRepository {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const response = await apiRequest<AuthResponseDto>('/auth/login', {
      method: 'POST',
      body: credentials,
    })

    return {
      user: {
        id: response.user.id,
        username: response.user.username,
        fullName: response.user.full_name,
        email: response.user.email,
        avatarUrl: response.user.avatar_url,
        role: requireDashboardRole(response.user.role),
      },
      accessToken: response.access_token,
      refreshToken: response.refresh_token,
      sessionId: response.session_id,
      accessExpiresAt: accessExpiration(response.access_expires_in),
      refreshExpiresAt: response.refresh_expires_at,
    }
  }

  async refresh(session: AuthSession): Promise<AuthSession> {
    const response = await apiRequest<RefreshResponseDto>('/auth/refresh', {
      method: 'POST',
      body: { refresh_token: session.refreshToken },
    })

    return {
      ...session,
      accessToken: response.access_token,
      refreshToken: response.refresh_token,
      sessionId: response.session_id,
      accessExpiresAt: accessExpiration(response.access_expires_in),
      refreshExpiresAt: response.refresh_expires_at,
    }
  }
}

export const authRepository = new HttpAuthRepository()
