import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { useAuthStore } from '@/stores/auth-store'
import type { Role } from '@/types/role'
import { homePathFor } from '../home-path'
import { SessionLoading } from './session-loading'

/**
 * Route guard for role-restricted pages (use as a layout route). Nothing protected renders
 * until session restoration finishes. This is UX only: the backend still enforces roles.
 */
export function RequireRole({ roles }: { roles: Role[] }) {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const signedOutByUser = useAuthStore((s) => s.signedOutByUser)
  const location = useLocation()

  if (status === 'initializing') return <SessionLoading />

  if (status === 'anonymous' || !user) {
    // They just chose to sign out: go to the storefront, not the login page.
    if (signedOutByUser) return <Navigate to="/" replace />
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  if (!roles.includes(user.role)) {
    return (
      <Container className="py-24">
        <EmptyState title="You don’t have access to this page">
          This area is for {roles.map((r) => r.toLowerCase()).join(' / ')} accounts.{' '}
          <Link
            to={homePathFor(user.role)}
            className="font-medium text-forest underline underline-offset-4"
          >
            {user.role === 'BUYER' ? 'Back to Discover' : 'Back to your workspace'}
          </Link>
        </EmptyState>
      </Container>
    )
  }

  return <Outlet />
}
