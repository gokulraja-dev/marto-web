import { NavLink } from 'react-router-dom'
import {
  Bell,
  LayoutDashboard,
  MessageSquare,
  Package,
  ReceiptText,
  Store,
  Tags,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'

interface Item {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

// Only pages that exist and that the seller role may open.
const groups: { title: string; items: Item[] }[] = [
  {
    title: 'Overview',
    items: [{ to: '/seller', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Catalogue',
    items: [
      { to: '/seller/products', label: 'Products', icon: Package },
      { to: '/seller/categories', label: 'Categories', icon: Tags },
    ],
  },
  {
    title: 'Sales',
    items: [
      { to: '/seller/orders', label: 'Orders', icon: ReceiptText },
      { to: '/account/messages', label: 'Messages', icon: MessageSquare },
      { to: '/seller/notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    title: 'Store',
    items: [{ to: '/seller/profile', label: 'Store profile', icon: Store, end: true }],
  },
]

/** Seller studio sidebar navigation (desktop sidebar and phone sheet). */
export function SellerNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Seller" className="space-y-6">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="eyebrow px-3 pb-2 text-ink-subtle">{g.title}</p>
          <ul className="space-y-0.5">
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
                        ? 'bg-forest text-ivory shadow-card'
                        : 'text-charcoal/80 hover:bg-sage/70 hover:text-forest',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        aria-hidden
                        className={cn(
                          'size-[18px]',
                          isActive ? 'text-lime' : 'text-ink-muted group-hover:text-forest',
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
