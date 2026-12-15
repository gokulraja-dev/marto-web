import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Layers, UserRound, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Item {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

// Only sections backed by existing, admin-authorised backend endpoints.
const groups: { title: string; items: Item[] }[] = [
  {
    title: 'Platform',
    items: [{ to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Marketplace',
    items: [{ to: '/admin/domains', label: 'Domain management', icon: Layers }],
  },
  { title: 'Settings', items: [{ to: '/admin/account', label: 'Account', icon: UserRound }] },
]

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="space-y-7">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="px-3 pb-2 font-mono text-eyebrow tracking-[0.18em] text-ivory/40 uppercase">
            {g.title}
          </p>
          <ul className="space-y-1">
            {g.items.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-gradient-to-r from-lime/18 to-lime/[0.04] text-ivory ring-1 ring-lime/25 ring-inset'
                        : 'text-ivory/65 hover:bg-ivory/[0.06] hover:text-ivory',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden
                          className="absolute top-2 bottom-2 -left-4 w-1 rounded-r-full bg-lime"
                        />
                      )}
                      <Icon
                        aria-hidden
                        className={cn(
                          'size-[18px] shrink-0',
                          isActive ? 'text-lime' : 'text-ivory/50 group-hover:text-ivory',
                        )}
                      />
                      {label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
