import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Search } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/date'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAdminDomains } from '../api/use-admin'
import { DomainStatusAction } from '../components/domain-status-action'
import { DomainStatusBadge } from '../components/domain-status-badge'
import { DomainThumb } from '../components/domain-thumb'
import { Notice, type NoticeState } from '../components/notice'
import { PageIntro } from '../components/page-intro'

type Filter = 'all' | 'active' | 'inactive'

export function AdminDomainsPage() {
  useDocumentTitle('Domains')
  const { data, isPending, isError, error, refetch } = useAdminDomains()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [notice, setNotice] = useState<NoticeState>()
  const notify = (message: string, kind: 'success' | 'error') => setNotice({ message, kind })

  const all = data ?? []
  const q = query.trim().toLowerCase()
  const rows = all.filter(
    (d) =>
      (filter === 'all' || (filter === 'active') === d.is_active) &&
      (!q || d.name.toLowerCase().includes(q) || d.slug.includes(q)),
  )

  return (
    <div className="space-y-6">
      <PageIntro
        title="Domains"
        actions={
          <Link to="/admin/domains/new" className={buttonStyles()}>
            <Plus aria-hidden className="size-4" /> New domain
          </Link>
        }
      >
        Top-level areas of the marketplace. Deactivating a domain hides it from buyers and from
        sellers creating categories.
      </PageIntro>

      <Notice notice={notice} />

      <div className="surface flex flex-wrap items-end gap-4 p-4 sm:p-5">
        <div className="min-w-0 flex-1 basis-56">
          <label htmlFor="domain-search" className="block text-sm font-medium text-forest">
            Search
          </label>
          <div className="relative mt-2">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="domain-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name or slug"
              className="field h-11 w-full pl-10 pr-4 text-sm"
            />
          </div>
        </div>
        <div>
          <label htmlFor="domain-filter" className="block text-sm font-medium text-forest">
            Status
          </label>
          <select
            id="domain-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="field mt-2 h-11 px-3 text-sm"
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        {data && (
          <p aria-live="polite" className="pb-3 text-sm text-ink-muted">
            {rows.length} of {all.length} domains
          </p>
        )}
      </div>

      {isPending ? (
        <div aria-hidden className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-sage" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState title="Couldn’t load domains" alert>
          {getErrorMessage(error)}{' '}
          <button onClick={() => void refetch()} className="font-medium text-forest underline">
            Try again
          </button>
        </EmptyState>
      ) : all.length === 0 ? (
        <EmptyState title="No domains yet">
          <Link
            to="/admin/domains/new"
            className="font-medium text-forest underline underline-offset-4"
          >
            Create the first domain
          </Link>{' '}
          to organise the marketplace.
        </EmptyState>
      ) : rows.length === 0 ? (
        <EmptyState title="No domains match">Try a different search or status.</EmptyState>
      ) : (
        <div className="surface overflow-hidden">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Domains</caption>
            <thead className="hidden border-b border-line bg-sage/50 text-xs font-semibold uppercase tracking-wider text-ink-muted md:table-header-group">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Domain
                </th>
                <th scope="col" className="hidden px-4 py-3 lg:table-cell">
                  Description
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="hidden px-4 py-3 xl:table-cell">
                  Updated
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((d) => (
                <tr key={d.id} className="block p-4 md:table-row md:p-0 [&>td]:md:table-cell">
                  <td className="block md:px-5 md:py-4">
                    <Link
                      to={`/admin/domains/${d.id}`}
                      className="group flex items-center gap-4 rounded-lg"
                    >
                      <DomainThumb domain={d} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-forest group-hover:underline">
                          {d.name}
                        </span>
                        <span className="block truncate font-mono text-xs text-ink-muted">
                          {d.slug}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="hidden max-w-sm px-4 py-4 text-ink-muted lg:table-cell">
                    <span className="line-clamp-2">{d.description || '—'}</span>
                  </td>
                  <td className="mt-3 block md:mt-0 md:px-4 md:py-4">
                    <DomainStatusBadge active={d.is_active} />
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-4 text-ink-muted xl:table-cell">
                    {formatDate(d.updated_at)}
                  </td>
                  <td className="mt-3 block md:mt-0 md:px-5 md:py-4">
                    <div className="flex flex-wrap items-center gap-2 md:flex-nowrap md:justify-end">
                      <Link
                        to={`/admin/domains/${d.id}`}
                        aria-label={`Edit ${d.name}`}
                        className={buttonStyles({ variant: 'ghost', size: 'sm' })}
                      >
                        <Pencil aria-hidden className="size-4" /> Edit
                      </Link>
                      <DomainStatusAction domain={d} notify={notify} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
