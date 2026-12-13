import { Link } from 'react-router-dom'
import { formatDate } from '@/lib/date'
import { formatPrice } from '@/lib/format'
import type { Order } from '../types'
import { OrderStatusBadge } from './order-status-badge'

interface Props {
  order: Order
  sellerName: string
  sellerLoading: boolean
  /** Query string of the list (`?page=2`) so "back" from the detail page restores it. */
  from: string
}

export function OrderCard({ order, sellerName, sellerLoading, from }: Props) {
  const count = order.items.length
  return (
    <li>
      <article
        aria-labelledby={`order-${order.id}`}
        className="border border-line bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id={`order-${order.id}`}
              className="[overflow-wrap:anywhere] font-mono text-base font-medium text-forest"
            >
              {order.order_number}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Placed {formatDate(order.created_at)}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-3">
          <div className="min-w-0">
            <dt className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Seller
            </dt>
            <dd className="mt-1 [overflow-wrap:anywhere] text-sm font-medium text-forest">
              {sellerLoading ? (
                <span aria-hidden className="inline-block h-4 w-24 animate-pulse bg-sage" />
              ) : (
                sellerName
              )}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Items
            </dt>
            <dd className="mt-1 text-sm text-forest">
              {count === 1 ? '1 item' : `${count} items`}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Total
            </dt>
            <dd className="mt-1 font-mono text-sm font-medium text-forest">
              {order.total_amount === null ? 'Price on request' : formatPrice(order.total_amount)}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex justify-end">
          <Link
            to={`/account/orders/${order.id}`}
            state={{ from }}
            aria-label={`View details for order ${order.order_number}`}
            className="text-sm font-medium text-forest underline underline-offset-4 hover:text-forest-700"
          >
            View details →
          </Link>
        </div>
      </article>
    </li>
  )
}
