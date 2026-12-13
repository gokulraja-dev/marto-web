import { Link } from 'react-router-dom'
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

  return (
    <Container className="py-14 sm:py-20">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your account</p>
      <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">
        Hello, {user.firstname}.
      </h1>
      <dl className="mt-10 max-w-xl divide-y divide-line border-y border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-6 py-4">
            <dt className="text-sm text-ink-muted">{label}</dt>
            <dd className="text-right font-mono text-sm text-forest">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid max-w-xl gap-3">
        <Link
          to="/account/orders"
          className="flex items-center justify-between border border-line px-5 py-4 text-forest hover:border-forest"
        >
          <span className="font-medium">My orders</span>
          <span aria-hidden>→</span>
        </Link>
        <Link
          to="/account/messages"
          className="flex items-center justify-between border border-line px-5 py-4 text-forest hover:border-forest"
        >
          <span className="font-medium">Messages</span>
          <span aria-hidden>→</span>
        </Link>
        <Link
          to="/account/addresses"
          className="flex items-center justify-between border border-line px-5 py-4 text-forest hover:border-forest"
        >
          <span className="font-medium">Saved addresses</span>
          <span aria-hidden>→</span>
        </Link>
      </div>
    </Container>
  )
}
