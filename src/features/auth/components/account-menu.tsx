import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { useAuthStore } from '@/stores/auth-store'
import { useLogout } from '../api/use-auth-mutations'

/** Header slot: sign in / create account when anonymous, account + sign out when signed in. */
export function AccountMenu() {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()

  if (status === 'initializing') {
    return <span aria-hidden className="h-9 w-24 animate-pulse bg-sage" />
  }

  if (status === 'anonymous' || !user) {
    return (
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/login"
          className="rounded-sm px-2 py-1 text-sm font-medium text-forest hover:underline hover:underline-offset-4"
        >
          Sign in
        </Link>
        <Link to="/register" className={buttonStyles({ size: 'sm' })}>
          Create account
        </Link>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 sm:gap-4">
      {(user.role === 'BUYER' || user.role === 'SELLER') && (
        <Link
          to="/account/messages"
          // Buyers also reach Messages from Account; sellers have no other entry point.
          className={`rounded-sm px-1 text-sm font-medium text-forest hover:underline hover:underline-offset-4 ${user.role === 'BUYER' ? 'hidden sm:inline' : ''}`}
        >
          Messages
        </Link>
      )}
      {user.role === 'BUYER' ? (
        <Link
          to="/account"
          className="rounded-sm px-1 text-sm font-medium text-forest hover:underline hover:underline-offset-4"
        >
          <span className="hidden md:inline">{user.firstname} · </span>Account
        </Link>
      ) : (
        <span className="hidden text-sm text-ink-muted md:inline">{user.firstname}</span>
      )}
      <Button
        variant="outline"
        size="sm"
        className="whitespace-nowrap"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        {logout.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        Sign out
      </Button>
    </div>
  )
}
