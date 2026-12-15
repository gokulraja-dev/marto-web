import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Handshake } from 'lucide-react'
import { Container } from '@/components/ui/container'
import { Logo } from '@/components/ui/logo'
import { cn } from '@/lib/cn'

interface Props {
  /** Product search; called twice with different ids (desktop row, phone row). */
  search: (id: string) => ReactNode
  /** "Domains" disclosure shown in the desktop section row. */
  domainMenu?: ReactNode
  /** Always visible, also on phones: notifications, cart. */
  utilities?: ReactNode
  /** Desktop-only shortcuts (orders, messages). */
  quickLinks?: ReactNode
  /** Desktop account dropdown or sign-in links. */
  account?: ReactNode
}

const sections = [
  { to: '/#products', hash: '#products', label: 'Products' },
  { to: '/#sellers', hash: '#sellers', label: 'Sellers' },
]

/**
 * Buyer shell header: a thin brand strip, the main row (logo, search, actions) and a section row.
 * Phones get logo + bell + cart, a full-width search, and the bottom tab bar (see BuyerTabBar).
 * Slots keep this component feature-agnostic.
 */
export function SiteHeader({ search, domainMenu, utilities, quickLinks, account }: Props) {
  const { pathname, hash } = useLocation()
  const homeActive = pathname === '/' && !hash

  return (
    <header className="sticky top-0 z-40">
      <div className="hidden bg-forest-950 text-ivory/75 md:block">
        <Container className="flex h-9 items-center justify-between text-xs">
          <p className="flex items-center gap-2">
            <Handshake aria-hidden className="size-3.5 text-lime" />
            Buy directly from independent sellers. Payment and delivery are agreed with each seller.
          </p>
          <p className="hidden font-mono tracking-wide text-ivory/50 lg:block">marto marketplace</p>
        </Container>
      </div>

      <div className="border-b border-line/70 bg-canvas/85 backdrop-blur-xl supports-[backdrop-filter]:bg-canvas/72">
        <Container className="flex h-16 items-center gap-3 md:h-[4.5rem] md:gap-6">
          <Logo />
          <div className="hidden min-w-0 flex-1 md:block md:max-w-xl lg:max-w-2xl">
            {search('site-search')}
          </div>
          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <div className="hidden items-center gap-0.5 lg:flex">{quickLinks}</div>
            {utilities}
            <div className="hidden md:ml-2 md:block">{account}</div>
          </div>
        </Container>

        <Container className="pb-3 md:hidden">{search('site-search-mobile')}</Container>

        <Container className="hidden h-12 items-center justify-between border-t border-line/60 md:flex">
          <nav aria-label="Marketplace" className="flex items-center gap-1">
            <Link
              to="/"
              aria-current={homeActive ? 'page' : undefined}
              className={cn(
                'flex h-9 items-center rounded-full px-3.5 text-sm font-medium transition-colors',
                homeActive ? 'bg-sage text-forest' : 'text-charcoal hover:bg-sage',
              )}
            >
              Home
            </Link>
            {domainMenu}
            {sections.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                aria-current={pathname === '/' && hash === s.hash ? 'location' : undefined}
                className="flex h-9 items-center rounded-full px-3.5 text-sm font-medium text-charcoal transition-colors hover:bg-sage aria-[current]:bg-sage aria-[current]:text-forest"
              >
                {s.label}
              </Link>
            ))}
          </nav>
          <p className="hidden items-center gap-2 text-xs text-ink-muted lg:flex">
            <span aria-hidden className="size-1.5 rounded-full bg-success" />
            Message any seller about an order
          </p>
        </Container>
      </div>
    </header>
  )
}
