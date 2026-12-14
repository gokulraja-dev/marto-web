import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Loader2,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  ShieldCheck,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/auth-store'
import type { AuthUser } from '@/types/user'
import { useLogout } from '../api/use-auth-mutations'

interface Entry {
  to: string
  label: string
  icon: LucideIcon
}

/** Role-specific destinations. Only pages that exist and that the role may open. */
function entriesFor(user: AuthUser): Entry[] {
  if (user.role === 'BUYER') {
    return [
      { to: '/account', label: 'Account', icon: UserRound },
      { to: '/account/orders', label: 'My orders', icon: Package },
      { to: '/account/messages', label: 'Messages', icon: MessageSquare },
      { to: '/account/notifications', label: 'Notifications', icon: Bell },
      { to: '/account/addresses', label: 'Saved addresses', icon: MapPin },
    ]
  }
  if (user.role === 'SELLER') {
    return [
      { to: '/seller', label: 'Seller dashboard', icon: Store },
      { to: '/account/messages', label: 'Messages', icon: MessageSquare },
    ]
  }
  return [{ to: '/admin', label: 'Admin portal', icon: ShieldCheck }]
}

/** Icon shortcuts beside the cart/bell (buyers: orders + messages; sellers: dashboard). */
export function HeaderQuickLinks() {
  const user = useAuthStore((s) => s.user)
  const status = useAuthStore((s) => s.status)
  const { pathname } = useLocation()
  if (status !== 'authenticated' || !user) return null
  const picks =
    user.role === 'BUYER'
      ? entriesFor(user).filter((e) => e.label === 'My orders' || e.label === 'Messages')
      : entriesFor(user).slice(0, 1)
  return (
    <>
      {picks.map(({ to, label, icon: Icon }) => {
        const active = pathname === to || pathname.startsWith(to + '/')
        return (
          <Link
            key={to}
            to={to}
            aria-label={label}
            title={label}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-medium transition-colors hover:bg-sage xl:px-3.5',
              active ? 'bg-sage text-forest' : 'text-forest',
            )}
          >
            <Icon aria-hidden className="size-5" />
            <span className="hidden xl:inline">{label}</span>
          </Link>
        )
      })}
    </>
  )
}

function SignOut({ className, children }: { className?: string; children: ReactNode }) {
  const logout = useLogout()
  return (
    <button
      type="button"
      role="menuitem"
      disabled={logout.isPending}
      onClick={() => logout.mutate()}
      className={className}
    >
      {logout.isPending ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : (
        <LogOut aria-hidden className="size-4" />
      )}
      {children}
    </button>
  )
}

/** Desktop account slot: sign in / create account when anonymous, else an account dropdown. */
export function AccountMenu() {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (status === 'initializing') {
    return <span aria-hidden className="block h-10 w-24 animate-pulse rounded-full bg-sage" />
  }

  if (status === 'anonymous' || !user) {
    return (
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/login"
          className="rounded-full px-3.5 py-2 text-sm font-medium text-forest transition-colors hover:bg-sage"
        >
          Sign in
        </Link>
        <Link to="/register" className={buttonStyles({ size: 'sm' })}>
          Create account
        </Link>
      </div>
    )
  }

  const entries = entriesFor(user)
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-2.5 shadow-xs transition-colors hover:border-forest/40"
      >
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-full bg-forest text-sm font-semibold text-lime"
        >
          {user.firstname.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-24 truncate text-sm font-medium text-forest lg:block">
          {user.firstname}
        </span>
        <span className="sr-only lg:hidden">Account menu</span>
        <ChevronDown aria-hidden className="size-4 text-ink-muted" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-line bg-white p-2 shadow-pop"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-forest">
              {user.firstname} {user.lastname}
            </p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <div className="my-1 border-t border-line" />
          {entries.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              role="menuitem"
              to={to}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-forest hover:bg-sage"
            >
              <Icon aria-hidden className="size-4 text-forest/70" /> {label}
            </Link>
          ))}
          <div className="my-1 border-t border-line" />
          <SignOut className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-forest hover:bg-sage disabled:opacity-60">
            Sign out
          </SignOut>
        </div>
      )}
    </div>
  )
}

/** Phone menu content: sign in/up when anonymous, else the account links and sign out. */
export function AccountDrawerLinks() {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()

  if (status !== 'authenticated' || !user) {
    if (status === 'initializing') return null
    return (
      <div className="grid grid-cols-2 gap-2">
        <Link to="/login" className={buttonStyles({ variant: 'outline' })}>
          Sign in
        </Link>
        <Link to="/register" className={buttonStyles()}>
          Create account
        </Link>
      </div>
    )
  }
  return (
    <div>
      <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
        Signed in as {user.firstname}
      </p>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {entriesFor(user).map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-forest"
            >
              <Icon aria-hidden className="size-[18px] text-forest/70" /> {label}
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
        className={`${buttonStyles({ variant: 'outline' })} mt-3 w-full`}
      >
        {logout.isPending ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <LogOut aria-hidden className="size-4" />
        )}
        Sign out
      </button>
    </div>
  )
}
