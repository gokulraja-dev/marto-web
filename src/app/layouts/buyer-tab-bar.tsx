import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Home,
  LayoutGrid,
  MessageSquare,
  Package,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { AccountDrawerLinks } from '@/features/auth'
import { BrowseSheet } from '@/features/storefront'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/auth-store'

type Tab =
  | {
      kind: 'link'
      to: string
      label: string
      icon: LucideIcon
      match: (p: string, h: string) => boolean
    }
  | { kind: 'sheet'; sheet: 'browse' | 'account'; label: string; icon: LucideIcon }

const tabCls = (active: boolean) =>
  cn(
    'relative flex h-full flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
    active ? 'text-forest' : 'text-ink-muted hover:text-forest',
  )

/** Phone navigation for the buyer shell (hidden from `md`). Every destination stays one tap away. */
export function BuyerTabBar() {
  const { pathname, hash } = useLocation()
  const isBuyer = useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'BUYER')
  const [sheet, setSheet] = useState<'browse' | 'account' | null>(null)

  const tabs: Tab[] = [
    {
      kind: 'link',
      to: '/',
      label: 'Home',
      icon: Home,
      match: (p, h) => p === '/' && h !== '#sellers',
    },
    { kind: 'sheet', sheet: 'browse', label: 'Browse', icon: LayoutGrid },
    isBuyer
      ? {
          kind: 'link',
          to: '/account/orders',
          label: 'Orders',
          icon: Package,
          match: (p) => p.startsWith('/account/orders'),
        }
      : {
          kind: 'link',
          to: '/#sellers',
          label: 'Sellers',
          icon: Store,
          match: (p, h) => p === '/' && h === '#sellers',
        },
    ...(isBuyer
      ? [
          {
            kind: 'link',
            to: '/account/messages',
            label: 'Messages',
            icon: MessageSquare,
            match: (p: string) => p.startsWith('/account/messages'),
          } as const,
        ]
      : []),
    { kind: 'sheet', sheet: 'account', label: 'Account', icon: UserRound },
  ]

  return (
    <>
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/92 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgb(23_61_50/0.18)] backdrop-blur-xl md:hidden"
      >
        <ul className="flex h-16">
          {tabs.map((t) => {
            const Icon = t.icon
            if (t.kind === 'link') {
              const active = t.match(pathname, hash)
              return (
                <li key={t.label} className="flex-1">
                  <Link
                    to={t.to}
                    aria-current={active ? 'page' : undefined}
                    className={tabCls(active)}
                  >
                    {active && (
                      <span
                        aria-hidden
                        className="absolute top-0 h-0.5 w-8 rounded-full bg-forest"
                      />
                    )}
                    <Icon aria-hidden className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                    {t.label}
                  </Link>
                </li>
              )
            }
            const active = sheet === t.sheet || (t.sheet === 'account' && pathname === '/account')
            return (
              <li key={t.label} className="flex-1">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={sheet === t.sheet}
                  onClick={() => setSheet(t.sheet)}
                  className={cn(tabCls(active), 'w-full')}
                >
                  <Icon aria-hidden className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                  {t.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      <BrowseSheet open={sheet === 'browse'} onClose={() => setSheet(null)} />
      <Dialog
        open={sheet === 'account'}
        onClose={() => setSheet(null)}
        title="Your account"
        placement="right"
      >
        <div className="px-5 pb-8">
          <AccountDrawerLinks onNavigate={() => setSheet(null)} />
        </div>
      </Dialog>
    </>
  )
}
