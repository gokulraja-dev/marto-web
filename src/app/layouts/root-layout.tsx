import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { AccountDrawerLinks, AccountMenu, HeaderQuickLinks } from '@/features/auth'
import { CartLink } from '@/features/cart'
import { NotificationBell } from '@/features/notifications'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'

/** Public/buyer shell. Seller and admin dashboards will get their own layouts beside this one. */
export function RootLayout() {
  const { hash, key } = useLocation()

  // Header links point at homepage sections (#domains, ...); scroll there after navigating.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, key])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to content
      </a>
      <SiteHeader
        quickLinks={<HeaderQuickLinks />}
        utilities={
          <>
            <NotificationBell />
            <CartLink />
          </>
        }
        account={<AccountMenu />}
        drawer={<AccountDrawerLinks />}
      />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </div>
  )
}
