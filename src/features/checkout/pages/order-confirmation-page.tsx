import { Link, Navigate, useLocation } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { formatPrice, formatQuantity } from '@/lib/format'
import { OrderStatusBadge } from '@/features/orders'
import { useDocumentTitle } from '@/lib/use-document-title'
import type { ConfirmationState, Order } from '../types'

/** Router state is untrusted input (history can be edited); accept only the expected shape. */
function readState(value: unknown): ConfirmationState | null {
  if (typeof value !== 'object' || value === null) return null
  const { orders, sellerNames } = value as Partial<ConfirmationState>
  if (!Array.isArray(orders) || orders.length === 0) return null
  const valid = orders.every(
    (o) =>
      typeof o?.id === 'number' &&
      typeof o.order_number === 'string' &&
      typeof o.seller_id === 'number' &&
      Array.isArray(o.items),
  )
  return valid ? { orders, sellerNames: sellerNames ?? {} } : null
}

function OrderCard({ order, sellerName }: { order: Order; sellerName: string | undefined }) {
  return (
    <article
      aria-labelledby={`order-${order.id}`}
      className="border border-line bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            Order request
          </p>
          <h2 id={`order-${order.id}`} className="font-mono text-lg font-medium text-forest">
            {order.order_number}
          </h2>
          <p className="mt-2 [overflow-wrap:anywhere] text-sm text-ink-muted">
            Seller:{' '}
            <span className="font-medium text-forest">
              {sellerName ?? 'Seller (name not available)'}
            </span>
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <ul className="divide-y divide-line">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-4 py-4">
            <div className="min-w-0">
              <p className="[overflow-wrap:anywhere] font-medium text-forest">
                {item.product_name}
              </p>
              <p className="mt-1 font-mono text-sm text-ink-muted">
                {formatQuantity(item.quantity)} {item.unit}
                {item.unit_price !== null && ` × ${formatPrice(item.unit_price)}`}
              </p>
            </div>
            <p className="shrink-0 text-right font-mono text-sm text-forest">
              {item.line_total === null ? 'Price on request' : formatPrice(item.line_total)}
            </p>
          </li>
        ))}
      </ul>

      <div className="flex items-baseline justify-between border-t border-forest pt-4">
        <span className="font-medium text-forest">Order total</span>
        <span className="font-mono text-lg font-medium text-forest">
          {order.total_amount === null ? (
            <span className="text-base">Price on request</span>
          ) : (
            formatPrice(order.total_amount)
          )}
        </span>
      </div>

      <div className="mt-6 grid gap-6 border-t border-line pt-5 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            Delivery address
          </p>
          <address className="mt-2 [overflow-wrap:anywhere] text-sm not-italic leading-relaxed text-charcoal">
            <span className="font-medium text-forest">{order.delivery_full_name}</span>
            <br />
            <span className="font-mono text-ink-muted">{order.delivery_phone}</span>
            <br />
            {order.delivery_address_line_1}
            {order.delivery_address_line_2 && (
              <>
                <br />
                {order.delivery_address_line_2}
              </>
            )}
            <br />
            {order.delivery_city}, {order.delivery_state} {order.delivery_postal_code}
            <br />
            {order.delivery_country}
            {order.delivery_landmark && (
              <>
                <br />
                <span className="text-ink-muted">Landmark: {order.delivery_landmark}</span>
              </>
            )}
          </address>
        </div>
        {order.notes && (
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Your notes
            </p>
            <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere] text-sm text-charcoal">
              {order.notes}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <Link
          to={`/account/orders/${order.id}`}
          aria-label={`View details for order ${order.order_number}`}
          className={buttonStyles({ variant: 'outline', size: 'sm' })}
        >
          View order details
        </Link>
      </div>
    </article>
  )
}

/**
 * Buyer-only (see router). Rendered from the checkout response in router state; with no valid
 * state nothing is shown and the buyer is sent to the cart (no order is ever assumed).
 */
export function OrderConfirmationPage() {
  useDocumentTitle('Order requests submitted')
  const location = useLocation()
  const state = readState(location.state)
  if (!state) return <Navigate to="/cart" replace />

  const { orders, sellerNames } = state
  return (
    <Container className="py-12 sm:py-16">
      <div className="flex items-start gap-4">
        <CheckCircle2 aria-hidden className="mt-2 size-8 shrink-0 text-forest" />
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Checkout complete
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">
            {orders.length === 1
              ? 'Order request submitted'
              : `${orders.length} order requests submitted`}
          </h1>
        </div>
      </div>

      <section
        aria-label="What happens next"
        className="mt-8 max-w-3xl border border-line bg-sage/40 p-6"
      >
        <h2 className="font-semibold text-forest">What happens next</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-charcoal">
          <li>
            {orders.length === 1 ? 'Your order has' : 'Your orders have'} been submitted as{' '}
            {orders.length === 1 ? 'a request' : 'requests'}, one per seller.
          </li>
          <li>Each seller must accept the order request before it goes ahead.</li>
          <li>
            Payment is arranged directly with each seller. Marto has not collected any payment.
          </li>
          <li>You can message each seller from the order’s details page.</li>
        </ul>
      </section>

      <div className="mt-10 grid max-w-3xl grid-cols-1 gap-8">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} sellerName={sellerNames[order.seller_id]} />
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/" className={buttonStyles({ variant: 'accent' })}>
          Continue browsing
        </Link>
        <Link to="/account/orders" className={buttonStyles({ variant: 'outline' })}>
          My orders
        </Link>
        <Link to="/cart" className={buttonStyles({ variant: 'ghost' })}>
          View cart
        </Link>
      </div>
    </Container>
  )
}
