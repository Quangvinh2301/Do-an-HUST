import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '@/lib/types'
import { homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

export function RequireAuth() {
  const user = useAuthStore((s) => s.user)
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  }
  return <Outlet />
}

export function RequireRole({ allow }: { allow: Role[] }) {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) {
    return <Navigate to={homePathForRole(user.role)} replace />
  }
  return <Outlet />
}

export function GuestOnly() {
  const user = useAuthStore((s) => s.user)
  if (user) return <Navigate to={homePathForRole(user.role)} replace />
  return <Outlet />
}
