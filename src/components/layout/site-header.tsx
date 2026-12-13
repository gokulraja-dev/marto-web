import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Container } from '@/components/ui/container'
import { Logo } from '@/components/ui/logo'

// Homepage sections. Search and cart controls are added with their features.
const links = [
  { hash: '#domains', label: 'Domains' },
  { hash: '#products', label: 'Latest' },
  { hash: '#sellers', label: 'Sellers' },
]

/** `actions` is the right-hand slot (account controls), supplied by the app shell. */
export function SiteHeader({ actions }: { actions?: ReactNode }) {
  const { search } = useLocation()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory">
      <Container className="flex h-16 items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-10">
          <Logo />
          {/* Section links are hidden on small screens to leave room for the account controls. */}
          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <Link
                key={l.hash}
                to={{ pathname: '/', search, hash: l.hash }}
                className="rounded-sm text-sm font-medium text-ink-muted transition-colors hover:text-forest"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        {actions}
      </Container>
    </header>
  )
}
