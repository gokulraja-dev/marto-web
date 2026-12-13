import { Link } from 'react-router-dom'
import { ClipboardList, FolderTree, Package, PackagePlus, Store } from 'lucide-react'

const ACTIONS = [
  { to: '/seller/products/new', label: 'Add product', icon: PackagePlus },
  { to: '/seller/products', label: 'Manage products', icon: Package },
  { to: '/seller/categories', label: 'Manage categories', icon: FolderTree },
  { to: '/seller/orders', label: 'View orders', icon: ClipboardList },
  { to: '/seller/profile', label: 'Edit store profile', icon: Store },
]

export function QuickActions() {
  return (
    <section aria-labelledby="quick-actions">
      <h2 id="quick-actions" className="text-lg font-semibold text-forest">
        Quick actions
      </h2>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {ACTIONS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex items-center gap-3 border border-line bg-white px-4 py-3 text-sm font-medium text-forest transition-colors hover:bg-sage"
            >
              <Icon aria-hidden className="size-4 shrink-0 text-forest/60" /> {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
