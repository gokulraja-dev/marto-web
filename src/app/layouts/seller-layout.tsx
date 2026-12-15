import { useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { ChevronsUpDown, LogOut, Menu, MessageSquare, Plus, Store, UserRound } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { buttonStyles, iconButtonStyles } from '@/components/ui/button-styles'
import { Dialog } from '@/components/ui/dialog'
import { FlushContainerContext } from '@/components/ui/container-context'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { IconButton } from '@/components/ui/icon-button'
import { Logo } from '@/components/ui/logo'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { SkipLink } from '@/components/layout/skip-link'
import { useLogout } from '@/features/auth'
import { NotificationBell } from '@/features/notifications'
import { SellerNav, SellerStoreCard } from '@/features/seller'
import { cn } from '@/lib/cn'
import { useRouteHandle } from '@/lib/route-handle'
import { useAuthStore } from '@/stores/auth-store'

function StudioMark({ inSheet }: { inSheet?: boolean }) {
  return (
    // In the phone sheet the close button sits top-right, so leave room for it.
    <div className={cn('flex items-center justify-between', inSheet && 'pr-11')}>
      <Logo />
      <span className="rounded-full bg-lime px-2.5 py-1 font-mono text-[10px] font-semibold tracking-widest text-forest uppercase">
        Studio
      </span>
    </div>
  )
}

function UserMenu({ placement }: { placement: 'sidebar' | 'header' }) {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  if (!user) return null
  const name = `${user.firstname} ${user.lastname}`.trim()
  const sidebar = placement === 'sidebar'

  return (
    <DropdownMenu
      side={sidebar ? 'top' : 'bottom'}
      align={sidebar ? 'start' : 'end'}
      className={sidebar ? 'w-[15rem]' : undefined}
      trigger={(props) =>
        sidebar ? (
          <button
            {...props}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-sage/70 aria-expanded:bg-sage/70"
          >
            <Avatar name={name} size="sm" tone="sage" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-forest">{name}</span>
              <span className="block truncate text-xs text-ink-muted">{user.email}</span>
            </span>
            <ChevronsUpDown aria-hidden className="size-4 text-ink-subtle" />
          </button>
        ) : (
          <button {...props} aria-label="Account menu" className="rounded-full">
            <Avatar name={name} size="sm" tone="sage" />
          </button>
        )
      }
    >
      {(close) => (
        <>
          <div className="px-3 pt-2 pb-2">
            <p className="truncate text-sm font-semibold text-forest">{name}</p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <MenuSeparator />
          <MenuItem to="/seller/profile" icon={Store} onSelect={close}>
            Store profile
          </MenuItem>
          <MenuItem to="/" icon={UserRound} onSelect={close}>
            Visit marketplace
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
    <div className="flex h-full flex-col gap-6 px-4 py-5">
      <StudioMark inSheet={!!onNavigate} />
      <SellerStoreCard onNavigate={onNavigate} />
      <div className="-mx-1 flex-1 overflow-y-auto px-1">
        <SellerNav onNavigate={onNavigate} />
      </div>
      <div className="border-t border-line pt-3">
        <UserMenu placement="sidebar" />
      </div>
    </div>
  )
}

/**
 * Seller studio: a light workspace with a persistent sidebar (store identity, grouped
 * navigation, account), a slim toolbar and a mist canvas. Rendered inside the SELLER guard.
 */
export function SellerLayout() {
  const { pathname } = useLocation()
  const page = useRouteHandle()
  const [drawer, setDrawer] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setDrawer(false)
  }
  const title = page?.title ?? 'Seller studio'
  const crumbs = [{ label: 'Studio', to: '/seller' }, ...(page?.crumbs ?? []), { label: title }]
  const onMessages = pathname.startsWith('/account/messages')

  return (
    <div className="min-h-dvh bg-mist lg:pl-[17rem]">
      <SkipLink />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[17rem] border-r border-line bg-paper lg:block">
        <SidebarBody />
      </aside>
      <Dialog
        open={drawer}
        onClose={() => setDrawer(false)}
        title="Seller navigation"
        hideTitle
        placement="left"
      >
        <SidebarBody onNavigate={() => setDrawer(false)} />
      </Dialog>

      <header className="sticky top-0 z-20 border-b border-line/80 bg-mist/80 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-10">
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
            <p className="truncate text-base font-semibold text-forest sm:hidden">{title}</p>
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <div className="hidden sm:block">
              <Link to="/seller/products/new" className={buttonStyles({ size: 'sm', pill: true })}>
                <Plus aria-hidden className="size-4" /> New product
              </Link>
            </div>
            <Link
              to="/account/messages"
              aria-label="Messages"
              title="Messages"
              aria-current={onMessages ? 'page' : undefined}
              className={cn(
                iconButtonStyles({ variant: 'ghost', size: 'md', pill: true }),
                onMessages && 'bg-sage',
              )}
            >
              <MessageSquare aria-hidden className="size-5" />
            </Link>
            <NotificationBell />
            <div className="lg:hidden">
              <UserMenu placement="header" />
            </div>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-[96rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10"
      >
        <FlushContainerContext value={true}>
          <Outlet />
        </FlushContainerContext>
      </main>
      <ScrollRestoration />
    </div>
  )
}
