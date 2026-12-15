import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/container'
import { Logo } from '@/components/ui/logo'

// Only routes that exist. Account links send anonymous visitors to sign in first.
const columns = [
  {
    title: 'Explore',
    links: [
      { to: '/#domains', label: 'Domains' },
      { to: '/#products', label: 'Latest products' },
      { to: '/#sellers', label: 'Sellers' },
    ],
  },
  {
    title: 'Your account',
    links: [
      { to: '/account/orders', label: 'My orders' },
      { to: '/account/messages', label: 'Messages' },
      { to: '/account/notifications', label: 'Notifications' },
      { to: '/cart', label: 'Cart' },
    ],
  },
]

const steps = [
  ['Discover', 'Browse products from independent sellers across every domain.'],
  ['Request', 'Place an order request. The seller accepts and dispatches it.'],
  ['Agree directly', 'Payment and delivery are arranged between you and the seller.'],
]

export function SiteFooter() {
  return (
    <footer className="mt-24 px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="relative overflow-hidden rounded-[2rem] bg-forest text-ivory">
        {/* Decorative arcs */}
        <svg
          aria-hidden
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -top-40 -right-40 size-[34rem] text-forest-600/60"
        >
          {[80, 130, 180].map((r) => (
            <circle
              key={r}
              cx="200"
              cy="200"
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          ))}
        </svg>
        <Container className="relative py-14 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div className="max-w-xl">
              <Logo tone="light" />
              <p className="mt-8 text-headline font-semibold text-ivory">
                A marketplace where you talk to the people who sell.
              </p>
              <ol className="mt-10 grid gap-5 sm:grid-cols-3">
                {steps.map(([title, text], i) => (
                  <li key={title}>
                    <span className="font-mono text-xs text-lime">0{i + 1}</span>
                    <p className="mt-2 font-medium text-ivory">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ivory/65">{text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="grid grid-cols-2 gap-8 lg:justify-items-end">
              {columns.map((c) => (
                <nav key={c.title} aria-label={c.title}>
                  <p className="font-mono text-eyebrow tracking-widest text-ivory/50 uppercase">
                    {c.title}
                  </p>
                  <ul className="mt-4 space-y-3">
                    {c.links.map((l) => (
                      <li key={l.to}>
                        <Link
                          to={l.to}
                          className="text-sm text-ivory/80 transition-colors hover:text-lime"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>
          <div className="mt-14 flex flex-col gap-3 border-t border-ivory/10 pt-6 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono">© {new Date().getFullYear()} Marto</p>
            <p>Marto does not process payments. Buyers and sellers settle directly.</p>
          </div>
        </Container>
      </div>
    </footer>
  )
}
