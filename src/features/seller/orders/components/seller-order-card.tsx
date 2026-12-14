import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/button-styles'
import { OrderItemsPreview, OrderStatusBadge, type Order } from '@/features/orders'
import { formatDate } from '@/lib/date'
import { formatPrice } from '@/lib/format'

interface Props {
  order: Order
  /** Query string of the list (`?status=ACCEPTED&page=2`) so "back" restores it. */
  from: string
}

/** No buyer identity is shown: the order response has only the buyer's user id. */
export function SellerOrderCard({ order, from }: Props) {
  return (
    <li>
      <article aria-labelledby={`order-${order.id}`} className="surface overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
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

        <div className="grid gap-5 px-5 py-5 sm:px-6 md:grid-cols-12 md:items-center">
          <div className="min-w-0 md:col-span-7">
            <OrderItemsPreview items={order.items} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-sage/50 px-4 py-3 md:col-span-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Total
              </p>
              <p className="mt-0.5 font-mono text-xl font-semibold text-forest">
                {order.total_amount === null ? (
                  <span className="text-base">Price on request</span>
                ) : (
                  formatPrice(order.total_amount)
                )}
              </p>
            </div>
            <Link
              to={`/seller/orders/${order.id}`}
              state={{ from }}
              aria-label={`View details for order ${order.order_number}`}
              className={buttonStyles({ variant: 'outline', size: 'sm' })}
            >
              View details
            </Link>
          </div>
        </div>
      </article>
    </li>
  )
}
