import { Loader2, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLogout } from '@/features/auth'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'

export function AdminAccountPage() {
  useDocumentTitle('Account')
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  if (!user) return null

  const rows = [
    ['Name', `${user.firstname} ${user.lastname}`],
    ['Email', user.email],
    ['Role', 'Administrator'],
    ['Status', user.is_active ? 'Active' : 'Inactive'],
  ]

  return (
    <div className="max-w-2xl space-y-6">
      <section className="surface p-5 sm:p-8">
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className="grid size-14 place-items-center rounded-2xl bg-forest text-xl font-semibold text-lime"
          >
            {user.firstname.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-semibold text-forest">
              {user.firstname} {user.lastname}
            </h2>
            <p className="truncate text-sm text-ink-muted">{user.email}</p>
          </div>
        </div>
        <dl className="mt-6 divide-y divide-line">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 py-3 text-sm">
              <dt className="text-ink-muted">{k}</dt>
              <dd className="min-w-0 truncate font-medium text-forest">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-ink-muted">
          Profile and password changes aren’t available yet: the backend has no endpoint for them.
        </p>
      </section>
      <Button variant="outline" disabled={logout.isPending} onClick={() => logout.mutate()}>
        {logout.isPending ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <LogOut aria-hidden className="size-4" />
        )}
        Sign out
      </Button>
    </div>
  )
}
