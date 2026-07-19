import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { FullPageLoader } from '../../shared/ui/feedback/FullPageLoader'
import { ProtectedRoute, PublicOnlyRoute, RoleRoute } from './RouteGuards'

const LoginPage = lazy(() => import('../../modules/auth/presentation/LoginPage').then((module) => ({ default: module.LoginPage })))
const BusinessDashboardPage = lazy(() => import('../../modules/business/presentation/pages/BusinessDashboardPage').then((module) => ({ default: module.BusinessDashboardPage })))
const AdminDashboardPage = lazy(() => import('../../modules/admin/presentation/AdminDashboardPage').then((module) => ({ default: module.AdminDashboardPage })))

export function AppRouter() {
  return (
    <Suspense fallback={<FullPageLoader label="Abriendo tu espacio" />}>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={<RoleRoute business={<Navigate to="/negocio" replace />} admin={<Navigate to="/admin" replace />} />}
          />
          <Route path="/negocio" element={<RoleRoute business={<BusinessDashboardPage />} />} />
          <Route path="/admin/*" element={<RoleRoute admin={<AdminDashboardPage />} />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
