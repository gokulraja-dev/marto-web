import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import type { OrderStatus } from '@/types/order'
import { statusLabel } from '../../orders/status-label'

export interface StatusCount {
  status: OrderStatus
  count: number | undefined
  isPending: boolean
  isError: boolean
  refetch: () => unknown
}

const SWATCH: Record<OrderStatus, string> = {
  REQUESTED: 'bg-lime',
  ACCEPTED: 'bg-forest',
  DISPATCHED: 'bg-forest/70',
  DELIVERED: 'bg-forest/40',
  COMPLETED: 'bg-sage ring-1 ring-inset ring-forest/30',
  REJECTED: 'bg-danger',
  CANCELLED: 'bg-ink-muted',
}

/**
 * Order distribution from the per-status server totals. Zero statuses are left out of the bar
 * and the legend. A status whose request failed is listed separately as unavailable (never as
 * 0), and the bar then says it only covers the counts that loaded.
 */
export function OrderStatusOverview({ counts }: { counts: StatusCount[] }) {
  const loading = counts.some((c) => c.isPending)
  const failed = counts.filter((c) => c.isError)
  const shown = counts.filter((c) => (c.count ?? 0) > 0)
  const sum = shown.reduce((n, c) => n + (c.count ?? 0), 0)

  return (
    <section aria-labelledby="status-overview" className="surface p-5 sm:p-6">
      <h2 id="status-overview" className="text-lg font-semibold text-forest">
        Orders by status
      </h2>

      {loading ? (
        <div aria-hidden className="mt-5 space-y-3">
          <div className="h-4 animate-pulse rounded-lg bg-sage" />
          <div className="h-4 w-2/3 animate-pulse rounded-lg bg-sage" />
        </div>
      ) : (
        <>
          {sum === 0 && failed.length === 0 && (
            <p className="mt-4 text-sm text-ink-muted">
              No orders yet, so there is nothing to show.
            </p>
          )}
          {sum > 0 && (
            <>
              <div
                role="img"
                aria-label={`Orders by status: ${shown.map((c) => `${statusLabel(c.status)} ${c.count}`).join(', ')}`}
                className="mt-5 flex h-4 w-full overflow-hidden bg-sage"
              >
                {shown.map((c) => (
                  <div
                    key={c.status}
                    className={cn('h-full', SWATCH[c.status])}
                    style={{ width: `${((c.count ?? 0) / sum) * 100}%` }}
                  />
                ))}
              </div>
              <ul className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {shown.map((c) => (
                  <li key={c.status}>
                    <Link
                      to={`/seller/orders?status=${c.status}`}
                      className="flex items-center gap-3 py-1 text-sm text-forest hover:underline"
                    >
                      <span aria-hidden className={cn('size-3 shrink-0', SWATCH[c.status])} />
                      <span className="flex-1">{statusLabel(c.status)}</span>
                      <span className="font-mono tabular-nums">{c.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {failed.length > 0 && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {sum > 0 ? 'The chart only includes the counts that loaded. ' : ''}
              Couldn’t load: {failed.map((c) => statusLabel(c.status)).join(', ')}.{' '}
              <button
                onClick={() => failed.forEach((c) => void c.refetch())}
                className="font-medium underline"
              >
                Try again
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
