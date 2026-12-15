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
import { Avatar } from '@/components/ui/avatar'
import { buttonStyles } from '@/components/ui/button-styles'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { Skeleton } from '@/components/ui/skeleton'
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
              active ? 'bg-sage text-forest' : 'text-charcoal',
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

const ROLE_LABEL = { BUYER: 'Buyer account', SELLER: 'Seller account', ADMIN: 'Administrator' }

/** Desktop account slot: sign in / create account when anonymous, else an account dropdown. */
export function AccountMenu() {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()

  if (status === 'initializing') return <Skeleton className="h-10 w-28 rounded-full" />

  if (status === 'anonymous' || !user) {
    return (
      <div className="flex items-center gap-1.5">
        <Link
          to="/login"
          className="rounded-full px-3.5 py-2 text-sm font-medium text-forest transition-colors hover:bg-sage"
        >
          Sign in
        </Link>
        <Link to="/register" className={buttonStyles({ size: 'sm', pill: true })}>
          Create account
        </Link>
      </div>
    )
  }

  const name = `${user.firstname} ${user.lastname}`.trim()
  return (
    <DropdownMenu
      trigger={(props) => (
        <button
          {...props}
          className="flex h-10 items-center gap-2 rounded-full border border-line bg-paper py-1 pr-2.5 pl-1 shadow-xs transition-colors hover:border-forest/40 aria-expanded:border-forest/50"
        >
          <Avatar name={name} size="sm" />
          <span className="hidden max-w-24 truncate text-sm font-medium text-forest xl:block">
            {user.firstname}
          </span>
          <span className="sr-only xl:hidden">Account menu</span>
          <ChevronDown aria-hidden className="size-4 text-ink-muted" />
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="flex items-center gap-3 px-3 pt-2 pb-3">
            <Avatar name={name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-forest">{name}</p>
              <p className="truncate text-xs text-ink-muted">{user.email}</p>
            </div>
          </div>
          <p className="eyebrow px-3 pb-1">{ROLE_LABEL[user.role]}</p>
          {entriesFor(user).map(({ to, label, icon }) => (
            <MenuItem key={to} to={to} icon={icon} onSelect={close}>
              {label}
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem
            icon={logout.isPending ? Loader2 : LogOut}
            disabled={logout.isPending}
            onSelect={() => logout.mutate()}
          >
            Sign out
          </MenuItem>
        </>
      )}
    </DropdownMenu>
  )
}

/** Phone account sheet content: sign in/up when anonymous, else the account links and sign out. */
export function AccountDrawerLinks({ onNavigate }: { onNavigate?: () => void }) {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()

  if (status !== 'authenticated' || !user) {
    if (status === 'initializing') return null
    return (
      <div className="space-y-3">
        <p className="text-sm text-ink-muted">
          Sign in to order from sellers, track your orders and message sellers.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Link to="/login" onClick={onNavigate} className={buttonStyles({ variant: 'outline' })}>
            Sign in
          </Link>
          <Link to="/register" onClick={onNavigate} className={buttonStyles()}>
            Create account
          </Link>
        </div>
      </div>
    )
  }
  const name = `${user.firstname} ${user.lastname}`.trim()
  return (
    <div>
      <div className="flex items-center gap-3 rounded-2xl bg-forest p-4 text-ivory">
        <Avatar name={name} size="lg" tone="lime" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          <p className="truncate text-xs text-ivory/70">{user.email}</p>
        </div>
      </div>
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
        {entriesFor(user).map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              onClick={onNavigate}
              className="flex items-center gap-3 px-4 py-3.5 text-[15px] font-medium text-forest hover:bg-mist"
            >
              <Icon aria-hidden className="size-[18px] text-ink-muted" /> {label}
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
        className={cn(buttonStyles({ variant: 'outline' }), 'mt-3 w-full')}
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
