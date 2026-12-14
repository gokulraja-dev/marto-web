import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Layers, UserRound, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

// Only sections backed by existing, admin-authorised backend endpoints.
const items: { to: string; label: string; icon: LucideIcon; end: boolean }[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/domains', label: 'Domain management', icon: Layers, end: false },
  { to: '/admin/account', label: 'Account', icon: UserRound, end: false },
]

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin">
      <ul className="space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-ivory/10 text-ivory shadow-[inset_3px_0_0_var(--color-lime)]'
                    : 'text-ivory/70 hover:bg-ivory/5 hover:text-ivory',
                )
              }
            >
              <Icon aria-hidden className="size-[18px] shrink-0" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
