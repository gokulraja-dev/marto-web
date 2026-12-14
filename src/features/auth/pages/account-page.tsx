import { Link } from 'react-router-dom'
import { ArrowRight, Bell, MapPin, MessageSquare, Package } from 'lucide-react'
import { Container } from '@/components/ui/container'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'

/** Buyer-only page. Shows exactly what GET /auth/me returns; more arrives with later modules. */
export function AccountPage() {
  useDocumentTitle('Account')
  const user = useAuthStore((s) => s.user)
  if (!user) return null

  const rows = [
    ['Name', `${user.firstname} ${user.lastname}`],
    ['Email', user.email],
    ['Role', user.role],
    ['Status', user.is_active ? 'Active' : 'Inactive'],
  ]

  const links = [
    {
      to: '/account/orders',
      label: 'My orders',
      hint: 'Track requests and delivery',
      icon: Package,
    },
    {
      to: '/account/messages',
      label: 'Messages',
      hint: 'Talk to your sellers',
      icon: MessageSquare,
    },
    {
      to: '/account/notifications',
      label: 'Notifications',
      hint: 'Order updates and new messages',
      icon: Bell,
    },
    {
      to: '/account/addresses',
      label: 'Saved addresses',
      hint: 'Where orders are delivered',
      icon: MapPin,
    },
  ]

  return (
    <Container className="py-14 sm:py-20">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your account</p>
      <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">
        Hello, {user.firstname}.
      </h1>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <section aria-label="Profile" className="surface min-w-0 p-6 sm:p-8 lg:col-span-5">
          <div className="flex items-center gap-4">
            <span
              aria-hidden
              className="grid size-14 place-items-center rounded-2xl bg-forest text-xl font-semibold text-lime"
            >
              {user.firstname.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-forest">
                {user.firstname} {user.lastname}
              </p>
              <p className="truncate text-sm text-ink-muted">{user.email}</p>
            </div>
          </div>
          <dl className="mt-6 divide-y divide-line border-t border-line">
            {rows.slice(2).map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-6 py-3.5">
                <dt className="text-sm text-ink-muted">{label}</dt>
                <dd className="text-right font-mono text-sm text-forest">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-1 lg:content-start">
          {links.map(({ to, label, hint, icon: Icon }) => (
            <li key={to} className="min-w-0">
              <Link
                to={to}
                className="surface-interactive flex items-center gap-4 px-5 py-4 text-forest"
              >
                <span
                  aria-hidden
                  className="grid size-11 shrink-0 place-items-center rounded-xl bg-sage"
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{label}</span>
                  <span className="block text-sm text-ink-muted">{hint}</span>
                </span>
                <ArrowRight aria-hidden className="size-4 text-ink-muted" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  )
}
