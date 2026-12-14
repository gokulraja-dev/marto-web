import { Outlet, ScrollRestoration } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { Logo } from '@/components/ui/logo'
import { useLogout } from '@/features/auth'
import { NotificationBell } from '@/features/notifications'
import { SellerNav } from '@/features/seller'
import { useAuthStore } from '@/stores/auth-store'

/** Seller shell: independent of the buyer `RootLayout`. Rendered inside the SELLER guard. */
export function SellerLayout() {
  const firstname = useAuthStore((s) => s.user?.firstname)
  const logout = useLogout()

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/85 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-10">
            <Logo />
            <span className="hidden font-mono text-xs uppercase tracking-widest text-ink-muted sm:inline">
              Seller
            </span>
            <SellerNav className="hidden xl:block" />
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            {firstname && (
              <span className="hidden text-sm text-ink-muted xl:inline">{firstname}</span>
            )}
            <NotificationBell />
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
        </Container>
        {/* Small screens: the same links in a second row instead of a hamburger (only three). */}
        <Container className="border-t border-line py-1 xl:hidden">
          <SellerNav className="-mx-3 overflow-x-auto" />
        </Container>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
