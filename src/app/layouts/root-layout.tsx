import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { AccountMenu, HeaderQuickLinks } from '@/features/auth'
import { CartLink } from '@/features/cart'
import { NotificationBell } from '@/features/notifications'
import { DomainMenu, HeaderSearch } from '@/features/storefront'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { SkipLink } from '@/components/layout/skip-link'
import { BuyerTabBar } from './buyer-tab-bar'

/** Buyer/public shell: editorial header, footer and a phone tab bar. Seller and admin have their own. */
export function RootLayout() {
  const { hash, key } = useLocation()

  // Header links point at homepage sections (#domains, ...); scroll there after navigating.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, key])

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <SkipLink />
      <SiteHeader
        search={(id) => <HeaderSearch id={id} />}
        domainMenu={<DomainMenu />}
        quickLinks={<HeaderQuickLinks />}
        utilities={
          <>
            <NotificationBell />
            <CartLink />
          </>
        }
        account={<AccountMenu />}
      />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <BuyerTabBar />
      <ScrollRestoration />
    </div>
  )
}
