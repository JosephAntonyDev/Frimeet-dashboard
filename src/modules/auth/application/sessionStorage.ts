import type { AuthSession } from '../domain/auth'

const sessionKey = 'frimeet.dashboard.session.v1'

export function readStoredSession(): AuthSession | null {
  const raw = window.sessionStorage.getItem(sessionKey)
  if (!raw) return null

  try {
    const session = JSON.parse(raw) as AuthSession
    if (!session.accessToken || !session.refreshToken || !session.user?.role) return null
    return session
  } catch {
    window.sessionStorage.removeItem(sessionKey)
    return null
  }
}

export function storeSession(session: AuthSession) {
  window.sessionStorage.setItem(sessionKey, JSON.stringify(session))
}

export function clearStoredSession() {
  window.sessionStorage.removeItem(sessionKey)
}

export function shouldRefreshSession(session: AuthSession) {
  return new Date(session.accessExpiresAt).getTime() <= Date.now() + 60_000
}
