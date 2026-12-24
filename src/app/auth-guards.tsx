import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'

export function ProtectedRoute() {
  const session = useAuthStore((s) => s.session)
  if (!session) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export function PublicOnlyRoute() {
  const session = useAuthStore((s) => s.session)
  if (session) {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}
