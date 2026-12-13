import { Link } from 'react-router-dom'
import { OrderStatusBadge, type Order } from '@/features/orders'
import { formatDate } from '@/lib/date'
import { getErrorMessage } from '@/lib/errors'
import { formatPrice } from '@/lib/format'

interface Props {
  orders: Order[] | undefined
  error: unknown
  isError: boolean
  onRetry: () => void
}

/** The newest orders from `GET /orders/seller?page=1&limit=5`. No buyer identity is shown. */
export function RecentOrders({ orders, isError, error, onRetry }: Props) {
  return (
    <section aria-labelledby="recent-orders" className="border border-line bg-white p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="recent-orders" className="text-lg font-semibold text-forest">
          Recent orders
        </h2>
        <Link to="/seller/orders" className="text-sm font-medium text-forest underline">
          View all orders
        </Link>
      </div>

      {isError ? (
        <div role="alert" className="mt-4 text-sm text-danger">
          Couldn’t load recent orders. {getErrorMessage(error)}{' '}
          <button onClick={onRetry} className="font-medium underline">
            Try again
          </button>
        </div>
      ) : orders === undefined ? (
        <div aria-hidden className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse bg-sage" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          No orders yet. They appear here when buyers place them.{' '}
          <Link to="/seller/products" className="font-medium text-forest underline">
            Check your products
          </Link>{' '}
          are active and priced.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                to={`/seller/orders/${o.id}`}
                aria-label={`Order ${o.order_number}, ${o.status.toLowerCase()}`}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 hover:bg-sage/40"
              >
                <div className="min-w-0">
                  <p className="[overflow-wrap:anywhere] font-mono text-sm font-medium text-forest">
                    {o.order_number}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {formatDate(o.created_at)} · {o.items.length}{' '}
                    {o.items.length === 1 ? 'item' : 'items'}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm text-forest">
                    {o.total_amount === null ? 'Price on request' : formatPrice(o.total_amount)}
                  </span>
                  <OrderStatusBadge status={o.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
