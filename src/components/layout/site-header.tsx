import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Container } from '@/components/ui/container'
import { Logo } from '@/components/ui/logo'
import { cn } from '@/lib/cn'

// Homepage sections.
const links = [
  { hash: '#domains', label: 'Domains' },
  { hash: '#products', label: 'Latest' },
  { hash: '#sellers', label: 'Sellers' },
]

interface Props {
  /** Icon shortcuts shown from `md` up (e.g. orders, messages). */
  quickLinks?: ReactNode
  /** Always visible, also on phones: cart, notifications. */
  utilities?: ReactNode
  /** Right-most control on `md` and up (account dropdown or sign-in links). */
  account?: ReactNode
  /** Content of the phone menu, below the section links (account links, sign out). */
  drawer?: ReactNode
}

/** Slots are supplied by the app shell so this component stays feature-agnostic. */
export function SiteHeader({ quickLinks, utilities, account, drawer }: Props) {
  const { search, pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)

  // Close the phone menu after any navigation.
  const here = pathname + search + hash
  const [lastHere, setLastHere] = useState(here)
  if (here !== lastHere) {
    setLastHere(here)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const linkTo = (l: (typeof links)[number]) => ({ pathname: '/', search, hash: l.hash })

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/85 backdrop-blur-md supports-[backdrop-filter]:bg-ivory/75">
      <Container className="flex h-16 items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-6 lg:gap-8">
          <Logo />
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.hash}
                to={linkTo(l)}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-sage hover:text-forest"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-0.5 sm:gap-1">
          <div className="hidden items-center gap-0.5 md:flex">{quickLinks}</div>
          {utilities}
          <div className="hidden md:ml-2 md:block">{account}</div>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full text-forest transition-colors hover:bg-sage md:hidden"
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </Container>

      <div
        id="mobile-menu"
        hidden={!open}
        className={cn(
          'absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-ivory shadow-pop md:hidden',
        )}
      >
        <Container className="space-y-5 py-5">
          <nav aria-label="Browse">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Browse
            </p>
            <ul className="grid grid-cols-3 gap-2">
              {links.map((l) => (
                <li key={l.hash}>
                  <Link
                    to={linkTo(l)}
                    className="block rounded-xl border border-line bg-white px-3 py-2.5 text-center text-sm font-medium text-forest"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {drawer}
        </Container>
      </div>
    </header>
  )
}
