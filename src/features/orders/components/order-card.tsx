import { Link } from 'react-router-dom'
import { ArrowRight, MessageSquare } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { buttonStyles } from '@/components/ui/button-styles'
import { formatDate } from '@/lib/date'
import { formatPrice, formatQuantity } from '@/lib/format'
import type { Order } from '../types'
import { OrderActions, type ActionNotice } from './order-actions'
import { OrderStatusBadge } from './order-status-badge'
import { OrderThumb } from './order-thumb'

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
  const thumbs = order.items.slice(0, 3)
  const lines = order.items.slice(0, 2)
  const more = itemCount - lines.length

  return (
    <li>
      <article
        aria-labelledby={`order-${order.id}`}
        className="overflow-hidden rounded-3xl bg-paper shadow-card ring-1 ring-line transition-shadow hover:shadow-lift"
      >
        <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-8">
          {/* Thumbnails: real product photos where still listed, otherwise a monogram. */}
          <div className="flex shrink-0 items-center" aria-hidden>
            {thumbs.map((item, i) => (
              <div
                key={item.id}
                className="rounded-2xl ring-4 ring-paper"
                style={{ marginLeft: i === 0 ? 0 : '-1.25rem', zIndex: thumbs.length - i }}
              >
                <OrderThumb
                  productId={item.product_id}
                  name={item.product_name}
                  className="size-16 sm:size-20"
                />
              </div>
            ))}
            {itemCount > thumbs.length && (
              <span className="-ml-5 grid size-16 place-items-center rounded-2xl bg-forest text-sm font-semibold text-lime ring-4 ring-paper sm:size-20">
                +{itemCount - thumbs.length}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2
                id={`order-${order.id}`}
                className="font-mono text-[15px] font-semibold text-forest [overflow-wrap:anywhere]"
              >
                {order.order_number}
              </h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
              <span>Placed {formatDate(order.created_at)}</span>
              <span aria-hidden>·</span>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Avatar name={sellerName} size="xs" shape="square" />
                {sellerLoading ? (
                  <span
                    aria-hidden
                    className="inline-block h-4 w-24 animate-pulse rounded bg-mist"
                  />
                ) : (
                  <span className="truncate font-medium text-forest">{sellerName}</span>
                )}
              </span>
            </p>
            <ul className="mt-3 space-y-0.5 text-sm" aria-label="Items in this order">
              {lines.map((item) => (
                <li key={item.id} className="truncate text-charcoal">
                  {item.product_name}
                  <span className="text-ink-muted">
                    {' '}
                    × {formatQuantity(item.quantity)} {item.unit}
                  </span>
                </li>
              ))}
              {more > 0 && (
                <li className="text-ink-muted">
                  +{more} more {more === 1 ? 'item' : 'items'}
                </li>
              )}
            </ul>
          </div>

          <div className="flex shrink-0 items-end justify-between gap-4 border-t border-line pt-4 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
            <div className="lg:text-right">
              <p className="text-xs text-ink-muted">
                Total · {itemCount === 1 ? '1 item' : `${itemCount} items`}
              </p>
              <p className="text-2xl font-semibold tracking-tight text-forest tabular-nums">
                {order.total_amount === null ? (
                  <span className="text-base">Price on request</span>
                ) : (
                  formatPrice(order.total_amount)
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-mist/50 px-5 py-3 sm:px-6">
          <OrderActions
            orderId={order.id}
            orderNumber={order.order_number}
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
            View details <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </article>
    </li>
  )
}
