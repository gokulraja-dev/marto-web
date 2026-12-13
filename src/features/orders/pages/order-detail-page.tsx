import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, MessageSquare } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { formatDateTime } from '@/lib/date'
import { getErrorMessage, isNotFound } from '@/lib/errors'
import { formatPrice, formatQuantity } from '@/lib/format'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useOrder } from '../api/use-orders'
import { OrderActions, type ActionNotice } from '../components/order-actions'
import { OrderAddress } from '../components/order-address'
import { OrderStatusBadge } from '../components/order-status-badge'
import { useSellerNames } from '../use-seller-names'

/** The URL segment must be a positive integer; anything else can't be an order id. */
function readOrderId(value: string | undefined) {
  return value !== undefined && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : undefined
}

/** `state.from` is history state (untrusted): accept only a plain query string like `?page=2`. */
function readFrom(state: unknown) {
  const from = (state as { from?: unknown } | null)?.from
  return typeof from === 'string' && /^\?page=[1-9]\d{0,5}$/.test(from) ? from : ''
}

function Skeleton() {
  return (
    <div aria-hidden className="mt-10 grid gap-8 lg:grid-cols-12">
      <div className="h-96 animate-pulse bg-sage lg:col-span-8" />
      <div className="h-64 animate-pulse bg-sage lg:col-span-4" />
    </div>
  )
}

function Label({ children }: { children: string }) {
  return (
    <dt className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">{children}</dt>
  )
}

/** Buyer-only (see router). Shows the order exactly as the backend stored it. */
export function OrderDetailPage() {
  const params = useParams()
  const location = useLocation()
  const orderId = readOrderId(params.orderId)
  const back = `/account/orders${readFrom(location.state)}`
  const { data: order, isPending, isError, error, refetch } = useOrder(orderId)
  const sellers = useSellerNames()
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
        <ArrowLeft aria-hidden className="size-4" /> My orders
      </Link>

      {notFound ? (
        <div className="mt-8">
          <EmptyState title="Order not found">
            We couldn’t find this order in your account.
            <div>
              <Link to="/account/orders" className={`${buttonStyles({ variant: 'accent' })} mt-4`}>
                Back to my orders
              </Link>
            </div>
          </EmptyState>
        </div>
      ) : isPending ? (
        <Skeleton />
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
                <MessageSquare aria-hidden className="size-4" /> Message seller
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
                    ? 'border border-danger px-4 py-3 text-sm text-danger'
                    : 'border border-line bg-sage/40 px-4 py-3 text-sm text-forest'
                }
              >
                {notice.message}
              </p>
            )}
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <section aria-labelledby="items-heading" className="min-w-0 lg:col-span-8">
              <h2 id="items-heading" className="text-lg font-semibold text-forest">
                Items
              </h2>
              <ul className="mt-3 divide-y divide-line border-y border-line">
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
              <div className="flex items-baseline justify-between pt-4">
                <span className="font-medium text-forest">Order total</span>
                <span className="font-mono text-lg font-medium text-forest">
                  {order.total_amount === null ? (
                    <span className="text-base">Price on request</span>
                  ) : (
                    formatPrice(order.total_amount)
                  )}
                </span>
              </div>

              <OrderActions orderId={order.id} status={order.status} onNotice={setNotice} />
            </section>

            <aside className="min-w-0 space-y-8 lg:col-span-4">
              <section aria-label="Order information">
                <dl className="space-y-4">
                  <div>
                    <Label>Seller</Label>
                    <dd className="mt-1 [overflow-wrap:anywhere] text-sm font-medium text-forest">
                      {sellers.loading ? (
                        <span aria-hidden className="inline-block h-4 w-28 animate-pulse bg-sage" />
                      ) : (
                        sellers.nameFor(order.seller_id)
                      )}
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

              <section aria-labelledby="address-heading" className="border-t border-line pt-6">
                <h2
                  id="address-heading"
                  className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                >
                  Delivery address
                </h2>
                <div className="mt-2">
                  <OrderAddress order={order} />
                </div>
              </section>

              {order.notes && (
                <section aria-labelledby="notes-heading" className="border-t border-line pt-6">
                  <h2
                    id="notes-heading"
                    className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                  >
                    Your notes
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
