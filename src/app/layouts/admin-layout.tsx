import { useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { ChevronsUpDown, ExternalLink, LogOut, Menu, ShieldCheck, UserRound } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { buttonStyles } from '@/components/ui/button-styles'
import { FlushContainerContext } from '@/components/ui/container-context'
import { Dialog } from '@/components/ui/dialog'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { IconButton } from '@/components/ui/icon-button'
import { Logo } from '@/components/ui/logo'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { SkipLink } from '@/components/layout/skip-link'
import { AdminNav, SystemStatus } from '@/features/admin'
import { useLogout } from '@/features/auth'
import { useRouteHandle, type RouteHandle } from '@/lib/route-handle'
import { useAuthStore } from '@/stores/auth-store'

/** Kept for existing imports; admin routes use the shared route handle. */
export type AdminRouteHandle = RouteHandle

function AdminIdentity({ onNavigate }: { onNavigate?: () => void }) {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  if (!user) return null
  const name = `${user.firstname} ${user.lastname}`.trim()
  return (
    <DropdownMenu
      side="top"
      align="start"
      className="w-[14.5rem]"
      trigger={(props) => (
        <button
          {...props}
          className="flex w-full items-center gap-3 rounded-2xl bg-ivory/[0.05] p-2.5 text-left ring-1 ring-ivory/10 transition hover:bg-ivory/[0.09] aria-expanded:bg-ivory/[0.09]"
        >
          <Avatar name={name} size="sm" tone="lime" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ivory">{name}</span>
            <span className="block truncate text-xs text-ivory/55">Administrator</span>
          </span>
          <ChevronsUpDown aria-hidden className="size-4 text-ivory/45" />
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="px-3 pt-2 pb-2">
            <p className="truncate text-sm font-semibold text-forest">{name}</p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <MenuSeparator />
          <MenuItem
            to="/admin/account"
            icon={UserRound}
            onSelect={() => {
              close()
              onNavigate?.()
            }}
          >
            Account
          </MenuItem>
          <MenuItem to="/" icon={ExternalLink} onSelect={close}>
            View storefront
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon={LogOut} disabled={logout.isPending} onSelect={() => logout.mutate()}>
            Sign out
          </MenuItem>
        </>
      )}
    </DropdownMenu>
  )
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden px-4 py-5">
      {/* Control-room texture: faint grid and a lime glow. Decorative. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgb(247_246_240/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(247_246_240/0.05)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-16 size-64 rounded-full bg-lime/10 blur-3xl"
      />

      <div
        className={
          onNavigate
            ? 'relative flex items-center justify-between pr-11 pl-1'
            : 'relative flex items-center justify-between px-1'
        }
      >
        <Logo tone="light" />
        <span className="flex items-center gap-1 rounded-full bg-ivory/[0.08] px-2 py-1 font-mono text-[10px] tracking-widest text-lime uppercase ring-1 ring-ivory/10">
          <ShieldCheck aria-hidden className="size-3" /> Admin
        </span>
      </div>
      <p className="relative mt-6 px-3 text-[13px] leading-snug text-ivory/55">
        Marketplace control centre
      </p>
      <div className="relative mt-6 flex-1 overflow-y-auto">
        <AdminNav onNavigate={onNavigate} />
      </div>
      <div className="relative space-y-3 pt-4">
        <AdminIdentity onNavigate={onNavigate} />
      </div>
    </div>
  )
}

/** Admin control centre: dark sidebar, status-aware header with breadcrumbs. ADMIN guard only. */
export function AdminLayout() {
  const location = useLocation()
  const page = useRouteHandle()
  const [drawer, setDrawer] = useState(false)
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setDrawer(false)
  }
  const title = page?.title ?? 'Admin'
  const crumbs = [{ label: 'Admin', to: '/admin' }, ...(page?.crumbs ?? []), { label: title }]

  return (
    <div className="min-h-dvh bg-mist lg:pl-[16.5rem]">
      <SkipLink />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[16.5rem] bg-forest-950 lg:block">
        <SidebarBody />
      </aside>
      <Dialog
        open={drawer}
        onClose={() => setDrawer(false)}
        title="Admin navigation"
        hideTitle
        placement="left"
        tone="dark"
      >
        <SidebarBody onNavigate={() => setDrawer(false)} />
      </Dialog>

      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur-xl">
        <div className="flex h-[4.5rem] items-center gap-3 px-4 sm:px-6 lg:px-10">
          <IconButton
            label="Open navigation"
            variant="outline"
            size="sm"
            onClick={() => setDrawer(true)}
            className="lg:hidden"
            aria-expanded={drawer}
          >
            <Menu aria-hidden className="size-5" />
          </IconButton>
          <div className="min-w-0 flex-1">
            <Breadcrumbs items={crumbs} className="hidden sm:block" />
            <h1 className="truncate text-lg font-semibold tracking-tight text-forest sm:mt-0.5 sm:text-xl">
              {title}
            </h1>
          </div>
          <div className="hidden md:block">
            <SystemStatus />
          </div>
          <div className="hidden xl:block">
            <Link to="/" className={buttonStyles({ variant: 'outline', size: 'sm', pill: true })}>
              <ExternalLink aria-hidden className="size-4" /> Storefront
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-[100rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10"
      >
        <div className="mb-5 md:hidden">
          <SystemStatus />
        </div>
        <FlushContainerContext value={true}>
          <Outlet />
        </FlushContainerContext>
      </main>
      <ScrollRestoration />
    </div>
  )
}
