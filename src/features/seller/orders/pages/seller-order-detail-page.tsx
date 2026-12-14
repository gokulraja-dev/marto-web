import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, MessageSquare } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { OrderAddress, OrderStatusBadge, useOrder, OrderProgress } from '@/features/orders'
import { formatDateTime } from '@/lib/date'
import { getErrorMessage, isNotFound } from '@/lib/errors'
import { formatPrice, formatQuantity } from '@/lib/format'
import { useDocumentTitle } from '@/lib/use-document-title'
import { SellerOrderActions, type ActionNotice } from '../components/seller-order-actions'

/** The URL segment must be a positive integer; anything else can't be an order id. */
function readOrderId(value: string | undefined) {
  return value !== undefined && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : undefined
}

/** `state.from` is history state (untrusted): accept only `?status=X&page=N` shapes. */
function readFrom(state: unknown) {
  const from = (state as { from?: unknown } | null)?.from
  return typeof from === 'string' && /^\?(status=[A-Z]+)?(&?page=[1-9]\d{0,5})?$/.test(from)
    ? from
    : ''
}

function Label({ children }: { children: string }) {
  return (
    <dt className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">{children}</dt>
  )
}

/** Seller-only (see router). Shows the order exactly as the backend stored it (snapshots). */
export function SellerOrderDetailPage() {
  const params = useParams()
  const location = useLocation()
  const orderId = readOrderId(params.orderId)
  const back = `/seller/orders${readFrom(location.state)}`
  const { data: order, isPending, isError, error, refetch } = useOrder(orderId)
  const [notice, setNotice] = useState<ActionNotice>()
  const noticeRef = useRef<HTMLDivElement>(null)

  useDocumentTitle(order ? `Order ${order.order_number}` : 'Order details')
  // Move focus to the outcome: the button that was pressed is usually gone by now.
  useEffect(() => {
    if (notice) noticeRef.current?.focus()
  }, [notice])

  const notFound = orderId === undefined || (isError && isNotFound(error))

  return (
    <Container className="py-12 sm:py-16">
      <Link
        to={back}
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Orders
      </Link>

      {notFound ? (
        <div className="mt-8">
          <EmptyState title="Order not found">
            We couldn’t find this order among your orders.
            <div>
              <Link to="/seller/orders" className={`${buttonStyles({ variant: 'accent' })} mt-4`}>
                Back to orders
              </Link>
            </div>
          </EmptyState>
        </div>
      ) : isPending ? (
        <div aria-hidden className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-lg bg-sage lg:col-span-8" />
          <div className="h-64 animate-pulse rounded-lg bg-sage lg:col-span-4" />
        </div>
      ) : isError ? (
        <div className="mt-8">
          <EmptyState title="Couldn’t load this order" alert>
            {getErrorMessage(error)}{' '}
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                Order request
              </p>
              <h1 className="mt-3 [overflow-wrap:anywhere] font-mono text-3xl font-medium text-forest sm:text-4xl">
                {order.order_number}
              </h1>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <Link
                to={`/account/messages/${order.id}`}
                className={buttonStyles({ variant: 'outline', size: 'sm' })}
              >
                <MessageSquare aria-hidden className="size-4" /> Message buyer
              </Link>
              <OrderStatusBadge status={order.status} />
            </div>
          </div>

          <div
            ref={noticeRef}
            tabIndex={-1}
            role={notice?.kind === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className="mt-6 outline-none empty:hidden"
          >
            {notice && (
              <p
                className={
                  notice.kind === 'error'
                    ? 'rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger'
                    : 'surface-muted px-4 py-3 text-sm text-forest'
                }
              >
                {notice.message}
              </p>
            )}
          </div>

          <div className="surface mt-8 px-4 py-5 sm:px-8">
            <OrderProgress status={order.status} />
          </div>

          <div className="mt-6 grid gap-10 lg:grid-cols-12">
            <section aria-labelledby="items-heading" className="min-w-0 lg:col-span-8">
              <h2 id="items-heading" className="text-lg font-semibold text-forest">
                Ordered products
              </h2>
              <ul className="surface mt-3 divide-y divide-line px-5 sm:px-6">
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
              <div className="mt-4 flex items-baseline justify-between rounded-xl bg-sage/50 px-5 py-4">
                <span className="font-medium text-forest">Order total</span>
                <span className="font-mono text-2xl font-semibold text-forest">
                  {order.total_amount === null ? (
                    <span className="text-base">Price on request</span>
                  ) : (
                    formatPrice(order.total_amount)
                  )}
                </span>
              </div>

              <SellerOrderActions orderId={order.id} status={order.status} onNotice={setNotice} />
            </section>

            <aside className="min-w-0 space-y-4 lg:col-span-4">
              <section aria-label="Order information" className="surface p-5">
                <dl className="space-y-4">
                  <div>
                    <Label>Status</Label>
                    <dd className="mt-1">
                      <OrderStatusBadge status={order.status} />
                    </dd>
                  </div>
                  <div>
                    <Label>Placed</Label>
                    <dd className="mt-1 text-sm text-forest">{formatDateTime(order.created_at)}</dd>
                  </div>
                  <div>
                    <Label>Last updated</Label>
                    <dd className="mt-1 text-sm text-forest">{formatDateTime(order.updated_at)}</dd>
                  </div>
                </dl>
              </section>

              <section aria-labelledby="address-heading" className="surface p-5">
                <h2
                  id="address-heading"
                  className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                >
                  Deliver to
                </h2>
                <div className="mt-2">
                  <OrderAddress order={order} />
                </div>
              </section>

              {order.notes && (
                <section aria-labelledby="notes-heading" className="surface p-5">
                  <h2
                    id="notes-heading"
                    className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                  >
                    Order notes
                  </h2>
                  <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere] text-sm text-charcoal">
                    {order.notes}
                  </p>
                </section>
              )}
            </aside>
          </div>
        </>
      )}
    </Container>
  )
}
