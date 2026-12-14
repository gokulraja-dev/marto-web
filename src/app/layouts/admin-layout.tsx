import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router-dom'
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Loader2,
  LogOut,
  Menu,
  UserRound,
  X,
} from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { AdminNav } from '@/features/admin'
import { useLogout } from '@/features/auth'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/auth-store'

export interface AdminRouteHandle {
  title: string
  /** Ancestors shown before the title in the breadcrumb trail. */
  crumbs?: { label: string; to: string }[]
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const logout = useLogout()
  return (
    <div className="flex h-full flex-col gap-6 p-5">
      <div className="flex items-center justify-between">
        <Logo tone="light" />
      </div>
      <p className="-mb-3 font-mono text-[11px] uppercase tracking-widest text-ivory/50">
        Administration
      </p>
      <AdminNav onNavigate={onNavigate} />
      <div className="mt-auto space-y-1 border-t border-ivory/10 pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ivory/70 transition-colors hover:bg-ivory/5 hover:text-ivory"
        >
          <ExternalLink aria-hidden className="size-[18px]" /> View storefront
        </Link>
        <button
          type="button"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ivory/70 transition-colors hover:bg-ivory/5 hover:text-ivory disabled:opacity-60"
        >
          {logout.isPending ? (
            <Loader2 aria-hidden className="size-[18px] animate-spin" />
          ) : (
            <LogOut aria-hidden className="size-[18px]" />
          )}
          Sign out
        </button>
      </div>
    </div>
  )
}

function AdminAccountMenu() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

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

  if (!user) return null
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-full border border-line bg-white py-1 pl-1 pr-3 shadow-xs transition-colors hover:border-forest/40"
      >
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-full bg-forest text-sm font-semibold text-lime"
        >
          {user.firstname.charAt(0).toUpperCase()}
        </span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-medium text-forest">{user.firstname}</span>
          <span className="block text-[11px] text-ink-muted">Administrator</span>
        </span>
        <span className="sr-only sm:hidden">Account menu</span>
        <ChevronDown aria-hidden className="size-4 text-ink-muted" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-line bg-white p-2 shadow-pop"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-medium text-forest">
              {user.firstname} {user.lastname}
            </p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <Link
            role="menuitem"
            to="/admin/account"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-forest hover:bg-sage"
          >
            <UserRound aria-hidden className="size-4" /> Account
          </Link>
          <button
            role="menuitem"
            type="button"
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-forest hover:bg-sage disabled:opacity-60"
          >
            <LogOut aria-hidden className="size-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  )
}

/** Admin shell: dark sidebar + header with breadcrumbs. Rendered inside the ADMIN guard. */
export function AdminLayout() {
  const matches = useMatches()
  const location = useLocation()
  const [drawer, setDrawer] = useState(false)
  const handle = [...matches].reverse().find((m) => m.handle)?.handle as
    AdminRouteHandle | undefined
  const title = handle?.title ?? 'Admin'
  const crumbs = [{ label: 'Admin', to: '/admin' }, ...(handle?.crumbs ?? [])]
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setDrawer(false)
  }

  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [drawer])

  return (
    <div className="min-h-dvh lg:pl-64">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-forest lg:block">
        <SidebarBody />
      </aside>

      <div
        className={cn('fixed inset-0 z-50 lg:hidden', !drawer && 'pointer-events-none')}
        aria-hidden={!drawer}
      >
        <div
          onClick={() => setDrawer(false)}
          className={cn(
            'absolute inset-0 bg-charcoal/50 transition-opacity',
            drawer ? 'opacity-100' : 'opacity-0',
          )}
        />
        <aside
          aria-label="Admin navigation"
          className={cn(
            'absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-forest shadow-pop transition-transform duration-200',
            drawer ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={drawer ? 0 : -1}
            onClick={() => setDrawer(false)}
            className="absolute right-3 top-5 grid size-9 place-items-center rounded-lg text-ivory/80 hover:bg-ivory/10"
          >
            <X aria-hidden className="size-5" />
          </button>
          {drawer && <SidebarBody onNavigate={() => setDrawer(false)} />}
        </aside>
      </div>

      <header className="sticky top-0 z-20 border-b border-line/70 bg-ivory/85 backdrop-blur-md">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={drawer}
            onClick={() => setDrawer(true)}
            className="grid size-10 place-items-center rounded-lg border border-line bg-white text-forest lg:hidden"
          >
            <Menu aria-hidden className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <nav aria-label="Breadcrumb" className="hidden sm:block">
              <ol className="flex items-center gap-1.5 text-xs text-ink-muted">
                {crumbs.map((c) => (
                  <li key={c.to} className="flex items-center gap-1.5">
                    <Link to={c.to} className="hover:text-forest hover:underline">
                      {c.label}
                    </Link>
                    <ChevronRight aria-hidden className="size-3" />
                  </li>
                ))}
                <li aria-current="page" className="font-medium text-forest">
                  {title}
                </li>
              </ol>
            </nav>
            <h1 className="truncate text-lg font-semibold leading-tight text-forest sm:text-xl">
              {title}
            </h1>
          </div>
          <AdminAccountMenu />
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[100rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
