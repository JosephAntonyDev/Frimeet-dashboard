import type { ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { FullPageLoader } from '../../shared/ui/feedback/FullPageLoader'
import { useAuth } from '../../modules/auth/presentation/useAuth'

export function ProtectedRoute() {
  const { status } = useAuth()

  if (status === 'restoring') return <FullPageLoader label="Restaurando tu sesión" />
  if (status === 'anonymous') return <Navigate to="/login" replace />
  return <Outlet />
}

export function PublicOnlyRoute() {
  const { status, session } = useAuth()

  if (status === 'restoring') return <FullPageLoader label="Preparando Frimeet" />
  if (status === 'authenticated') {
    return <Navigate to={session.user.role === 'admin' ? '/admin' : '/negocio'} replace />
  }
  return <Outlet />
}

interface RoleRouteProps {
  business?: ReactNode
  admin?: ReactNode
}

export function RoleRoute({ business, admin }: RoleRouteProps) {
  const { session } = useAuth()

  if (session.user.role === 'admin') {
    return admin ?? <Navigate to="/admin" replace />
  }

  return business ?? <Navigate to="/negocio" replace />
}
