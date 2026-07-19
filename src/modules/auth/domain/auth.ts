export type DashboardRole = 'negocio' | 'admin'

export interface AuthUser {
  id: string
  username: string
  fullName: string
  email: string
  avatarUrl: string | null
  role: DashboardRole
}

export interface AuthSession {
  user: AuthUser
  accessToken: string
  refreshToken: string
  sessionId: string
  accessExpiresAt: string
  refreshExpiresAt: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>
  refresh(session: AuthSession): Promise<AuthSession>
}
