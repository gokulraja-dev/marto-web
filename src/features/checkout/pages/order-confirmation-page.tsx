import { Link, Navigate, useLocation } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ClipboardCheck, Handshake, MessagesSquare } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { formatPrice, formatQuantity } from '@/lib/format'
import { OrderStatusBadge } from '@/features/orders'
import { useDocumentTitle } from '@/lib/use-document-title'
import { CheckoutSteps } from '../components/checkout-steps'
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
      className="rounded-3xl bg-paper p-6 shadow-card ring-1 ring-line sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={sellerName ?? 'Seller'} size="lg" shape="square" />
          <div className="min-w-0">
            <h2 id={`order-${order.id}`} className="font-mono text-base font-semibold text-forest">
              {order.order_number}
            </h2>
            <p className="mt-0.5 text-sm text-ink-muted [overflow-wrap:anywhere]">
              to{' '}
              <span className="font-medium text-forest">
                {sellerName ?? 'Seller (name not available)'}
              </span>
            </p>
          </div>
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

      <div className="flex items-baseline justify-between border-t border-line-strong pt-4">
        <span className="font-medium text-forest">Order total</span>
        <span className="text-xl font-semibold text-forest tabular-nums">
          {order.total_amount === null ? (
            <span className="text-base">Price on request</span>
          ) : (
            formatPrice(order.total_amount)
          )}
        </span>
      </div>

      <div className="mt-6 grid gap-6 border-t border-line pt-5 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="eyebrow">Delivery address</p>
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
            <p className="eyebrow">Your notes</p>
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
          className={buttonStyles({ variant: 'secondary', size: 'sm' })}
        >
          View order details <ArrowRight aria-hidden className="size-4" />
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
    <Container className="py-10 sm:py-14">
      <CheckoutSteps current={2} className="max-w-xl" />

      <div className="relative mt-8 overflow-hidden rounded-[2rem] bg-forest px-6 py-10 text-ivory sm:px-10 sm:py-12">
        <div aria-hidden className="bg-dots absolute inset-0 opacity-10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-lime text-forest animate-pop-in">
            <CheckCircle2 aria-hidden className="size-8" />
          </span>
          <div>
            <p className="font-mono text-eyebrow tracking-[0.14em] text-lime uppercase">
              Checkout complete
            </p>
            <h1 className="mt-2 text-display font-semibold">
              {orders.length === 1
                ? 'Order request submitted'
                : `${orders.length} order requests submitted`}
            </h1>
            <p className="mt-2 max-w-2xl text-ivory/75">
              {orders.length === 1 ? 'Your request has' : 'Your requests have'} been sent, one per
              seller. Marto has not collected any payment.
            </p>
          </div>
        </div>
      </div>

      <section aria-labelledby="next-title" className="mt-10">
        <h2 id="next-title" className="text-title font-semibold text-forest">
          What happens next
        </h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: ClipboardCheck,
              title: 'The seller reviews it',
              text: 'Each seller must accept the order request before it goes ahead.',
            },
            {
              icon: MessagesSquare,
              title: 'You talk on the order',
              text: 'Message each seller from the order’s details page.',
            },
            {
              icon: Handshake,
              title: 'You agree the terms',
              text: 'Payment and delivery are arranged directly with each seller.',
            },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-3xl bg-mist p-5">
              <Icon aria-hidden className="size-5 text-forest" />
              <p className="mt-3 font-semibold text-forest">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} sellerName={sellerNames[order.seller_id]} />
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/account/orders" className={buttonStyles({ variant: 'primary' })}>
          Go to My orders
        </Link>
        <Link to="/" className={buttonStyles({ variant: 'outline' })}>
          Continue browsing
        </Link>
        <Link to="/cart" className={buttonStyles({ variant: 'ghost' })}>
          View cart
        </Link>
      </div>
    </Container>
  )
}
