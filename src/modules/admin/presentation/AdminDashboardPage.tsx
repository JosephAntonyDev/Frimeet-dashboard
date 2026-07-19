import { Navigate, useLocation } from 'react-router-dom'
import { AdminClaimsQueue } from './components/AdminClaimsQueue'
import { AdminDashboardShell } from './components/AdminDashboardShell'
import { AdminOverview } from './components/AdminOverview'
import { AdminReportsQueue } from './components/AdminReportsQueue'
import { AdminSupportQueue } from './components/AdminSupportQueue'

export function AdminDashboardPage() {
  const { pathname } = useLocation()

  let content
  switch (pathname) {
    case '/admin':
    case '/admin/':
      content = <AdminOverview />
      break
    case '/admin/reportes':
      content = <AdminReportsQueue />
      break
    case '/admin/reclamaciones':
      content = <AdminClaimsQueue />
      break
    case '/admin/solicitudes':
      content = <AdminSupportQueue />
      break
    default:
      return <Navigate to="/admin" replace />
  }

  return <AdminDashboardShell>{content}</AdminDashboardShell>
}
