import { createContext } from 'react'
import type { AuthSession, LoginCredentials } from '../domain/auth'

export type AuthStatus = 'restoring' | 'anonymous' | 'authenticated'

export interface AuthContextValue {
  status: AuthStatus
  session: AuthSession
  login(credentials: LoginCredentials): Promise<void>
  logout(): void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
