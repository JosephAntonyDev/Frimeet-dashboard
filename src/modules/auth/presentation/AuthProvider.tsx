import { useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { authRepository } from '../infrastructure/HttpAuthRepository'
import type { AuthSession, LoginCredentials } from '../domain/auth'
import {
  clearStoredSession,
  readStoredSession,
  shouldRefreshSession,
  storeSession,
} from '../application/sessionStorage'
import { AuthContext, type AuthStatus } from './AuthContext'

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>('restoring')
  const [session, setSession] = useState<AuthSession | null>(null)

  useEffect(() => {
    let active = true

    async function restore() {
      const stored = readStoredSession()
      if (!stored || new Date(stored.refreshExpiresAt).getTime() <= Date.now()) {
        clearStoredSession()
        if (active) setStatus('anonymous')
        return
      }

      try {
        const validSession = shouldRefreshSession(stored) ? await authRepository.refresh(stored) : stored
        storeSession(validSession)
        if (active) {
          setSession(validSession)
          setStatus('authenticated')
        }
      } catch {
        clearStoredSession()
        if (active) setStatus('anonymous')
      }
    }

    void restore()
    return () => {
      active = false
    }
  }, [])

  const value = useMemo(
    () => ({
      status,
      session: session as AuthSession,
      async login(credentials: LoginCredentials) {
        const nextSession = await authRepository.login(credentials)
        storeSession(nextSession)
        setSession(nextSession)
        setStatus('authenticated')
      },
      logout() {
        clearStoredSession()
        setSession(null)
        setStatus('anonymous')
      },
    }),
    [session, status],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
