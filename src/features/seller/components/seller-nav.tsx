import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'

// Only pages that exist. Products, categories and orders are added with their features.
const items = [
  { to: '/seller', label: 'Dashboard', end: true },
  { to: '/seller/profile', label: 'Store profile', end: true },
  { to: '/seller/categories', label: 'Categories', end: false },
  { to: '/seller/products', label: 'Products', end: false },
  { to: '/seller/orders', label: 'Orders', end: false },
  { to: '/account/messages', label: 'Messages', end: false },
]

export function SellerNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Seller" className={className}>
      <ul className="flex items-center gap-0.5 sm:gap-2">
        {items.map((i) => (
          <li key={i.to}>
            <NavLink
              to={i.to}
              end={i.end}
              className={({ isActive }) =>
                cn(
                  'block whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-colors sm:px-3 sm:text-sm',
                  isActive ? 'bg-sage text-forest' : 'text-ink-muted hover:text-forest',
                )
              }
            >
              {i.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
