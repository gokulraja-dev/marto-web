import { Link } from 'react-router-dom'
import { MessageSquare, Store } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { formatDate } from '@/lib/date'
import { formatPrice } from '@/lib/format'
import type { Order } from '../types'
import { OrderActions, type ActionNotice } from './order-actions'
import { OrderItemsPreview } from './order-items-preview'
import { OrderStatusBadge } from './order-status-badge'

interface Props {
  order: Order
  sellerName: string
  sellerLoading: boolean
  /** Query string of the list (`?status=…&page=2`) so "back" from the detail page restores it. */
  from: string
  onNotice: (notice: ActionNotice) => void
}

export function OrderCard({ order, sellerName, sellerLoading, from, onNotice }: Props) {
  const itemCount = order.items.length
  return (
    <li>
      <article
        aria-labelledby={`order-${order.id}`}
        className="surface overflow-hidden transition-shadow hover:shadow-lift"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <h2
              id={`order-${order.id}`}
              className="[overflow-wrap:anywhere] font-mono text-[15px] font-semibold text-forest"
            >
              {order.order_number}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Placed {formatDate(order.created_at)}
              <span aria-hidden> · </span>
              {itemCount === 1 ? '1 item' : `${itemCount} items`}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="grid gap-5 px-5 py-5 sm:px-6 md:grid-cols-12 md:items-center">
          <div className="min-w-0 md:col-span-7">
            <OrderItemsPreview items={order.items} />
          </div>
          <div className="rounded-xl bg-sage/50 px-4 py-3.5 md:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Order total
            </p>
            <p className="mt-0.5 font-mono text-2xl font-semibold text-forest">
              {order.total_amount === null ? (
                <span className="text-base">Price on request</span>
              ) : (
                formatPrice(order.total_amount)
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line bg-sage/25 px-5 py-3.5 sm:px-6">
          <p className="flex min-w-0 items-center gap-2 text-sm text-ink-muted">
            <Store aria-hidden className="size-4 shrink-0 text-forest/60" />
            <span className="shrink-0">Sold by</span>
            {sellerLoading ? (
              <span aria-hidden className="inline-block h-4 w-24 animate-pulse rounded bg-sage" />
            ) : (
              <span className="truncate font-medium text-forest">{sellerName}</span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <OrderActions
              orderId={order.id}
              status={order.status}
              onNotice={onNotice}
              layout="inline"
            />
            <Link
              to={`/account/messages/${order.id}`}
              aria-label={`Message seller about order ${order.order_number}`}
              className={buttonStyles({ variant: 'ghost', size: 'sm' })}
            >
              <MessageSquare aria-hidden className="size-4" /> Message
            </Link>
            <Link
              to={`/account/orders/${order.id}`}
              state={{ from }}
              aria-label={`View details for order ${order.order_number}`}
              className={buttonStyles({ variant: 'primary', size: 'sm' })}
            >
              View details
            </Link>
          </div>
        </div>
      </article>
    </li>
  )
}
