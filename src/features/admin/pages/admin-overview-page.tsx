import { Link } from 'react-router-dom'
import { ArrowRight, Boxes, EyeOff, ImageOff, Layers, Plus, Store } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/date'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'
import { useAdminDomains, usePublicCounts } from '../api/use-admin'
import { DomainStatusBadge } from '../components/domain-status-badge'
import { DomainThumb } from '../components/domain-thumb'
import { StatTile } from '../components/stat-tile'

export function AdminOverviewPage() {
  useDocumentTitle('Admin overview')
  const firstname = useAuthStore((s) => s.user?.firstname)
  const domains = useAdminDomains()
  const counts = usePublicCounts()

  const list = domains.data ?? []
  const active = list.filter((d) => d.is_active).length
  const inactive = list.length - active
  const withoutImage = list.filter((d) => !d.primary_image).length
  const recent = [...list].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 5)
  const loading = domains.isPending

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-forest p-6 text-ivory shadow-lift sm:p-9">
        <div
          aria-hidden
          className="absolute -right-16 -top-20 size-64 rounded-full bg-lime/20 blur-3xl"
        />
        <p className="font-mono text-xs uppercase tracking-widest text-lime">Administration</p>
        <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Welcome back{firstname ? `, ${firstname}` : ''}.
        </h2>
        <p className="mt-3 max-w-xl text-ivory/75">
          Manage the domains that organise the marketplace. Buyers browse by domain and sellers file
          their categories under one.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/admin/domains/new" className={buttonStyles({ variant: 'accent' })}>
            <Plus aria-hidden className="size-4" /> New domain
          </Link>
          <Link
            to="/admin/domains"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-ivory/30 px-5 text-sm font-medium text-ivory transition hover:bg-ivory/10"
          >
            Manage domains
          </Link>
        </div>
      </section>

      {domains.isError ? (
        <EmptyState title="Couldn’t load domains" alert>
          {getErrorMessage(domains.error)}{' '}
          <button
            onClick={() => void domains.refetch()}
            className="font-medium text-forest underline"
          >
            Try again
          </button>
        </EmptyState>
      ) : (
        <section aria-labelledby="ov-domains">
          <h3
            id="ov-domains"
            className="text-sm font-semibold uppercase tracking-widest text-ink-muted"
          >
            Domains
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatTile
              label="Total domains"
              value={list.length}
              icon={Layers}
              loading={loading}
              highlight
            />
            <StatTile
              label="Active"
              value={active}
              icon={Boxes}
              loading={loading}
              hint="Visible to buyers and sellers"
            />
            <StatTile
              label="Inactive"
              value={inactive}
              icon={EyeOff}
              loading={loading}
              hint="Hidden from the marketplace"
            />
            <StatTile
              label="Without an image"
              value={withoutImage}
              icon={ImageOff}
              loading={loading}
              hint="Shown as a monogram tile"
            />
          </div>
        </section>
      )}

      <section aria-labelledby="ov-market">
        <h3
          id="ov-market"
          className="text-sm font-semibold uppercase tracking-widest text-ink-muted"
        >
          Marketplace today
        </h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <StatTile
            label="Products on sale"
            value={counts.data?.products ?? '—'}
            icon={Boxes}
            loading={counts.isPending}
            hint={counts.isError ? 'Couldn’t be loaded' : 'Listed publicly, from active sellers'}
          />
          <StatTile
            label="Sellers on the storefront"
            value={counts.data?.sellers ?? '—'}
            icon={Store}
            loading={counts.isPending}
            hint={counts.isError ? 'Couldn’t be loaded' : 'Public seller profiles'}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section aria-labelledby="ov-recent" className="surface min-w-0 p-5 sm:p-7 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h3 id="ov-recent" className="text-lg font-semibold text-forest">
              Recently updated domains
            </h3>
            <Link
              to="/admin/domains"
              className="inline-flex items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              View all <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          {loading ? (
            <div aria-hidden className="mt-5 space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-sage" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="mt-5">
              <EmptyState title="No domains yet">
                Create the first domain so sellers can start organising their products.
              </EmptyState>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {recent.map((d) => (
                <li key={d.id}>
                  <Link
                    to={`/admin/domains/${d.id}`}
                    className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-sage/50"
                  >
                    <DomainThumb domain={d} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-forest">{d.name}</span>
                      <span className="block text-xs text-ink-muted">
                        Updated {formatDate(d.updated_at)}
                      </span>
                    </span>
                    <DomainStatusBadge active={d.is_active} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="ov-future" className="surface-muted p-5 sm:p-7">
          <h3 id="ov-future" className="text-lg font-semibold text-forest">
            Not available yet
          </h3>
          <p className="mt-2 text-sm text-ink-muted">
            The backend has no admin endpoints for these, so they are not shown rather than
            estimated:
          </p>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-ink">
            <li>User, buyer and seller totals</li>
            <li>Platform-wide order and product counts</li>
            <li>Activity feed and audit log</li>
            <li>User and seller moderation</li>
          </ul>
        </section>
      </div>
    </div>
  )
}
