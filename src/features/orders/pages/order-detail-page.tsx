import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, MessageSquare, Store } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { formatDateTime } from '@/lib/date'
import { getErrorMessage, isNotFound } from '@/lib/errors'
import { formatPrice, formatQuantity } from '@/lib/format'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useOrder } from '../api/use-orders'
import { OrderProgress } from '../components/order-progress'
import { OrderActions, type ActionNotice } from '../components/order-actions'
import { OrderAddress } from '../components/order-address'
import { OrderStatusBadge } from '../components/order-status-badge'
import { OrderThumb } from '../components/order-thumb'
import { useSellerNames } from '../use-seller-names'

/** The URL segment must be a positive integer; anything else can't be an order id. */
function readOrderId(value: string | undefined) {
  return value !== undefined && /^[1-9]\d{0,9}$/.test(value) ? Number(value) : undefined
}

/** `state.from` is history state (untrusted): accept only a plain list query like `?status=ACCEPTED&page=2`. */
function readFrom(state: unknown) {
  const from = (state as { from?: unknown } | null)?.from
  return typeof from === 'string' &&
    /^\?(?:status=[A-Z]{1,12})?&?(?:page=[1-9]\d{0,5})?$/.test(from)
    ? from
    : ''
}

function Skeleton() {
  return (
    <div aria-hidden className="mt-10 grid gap-8 lg:grid-cols-12">
      <div className="h-96 animate-pulse rounded-lg bg-sage lg:col-span-8" />
      <div className="h-64 animate-pulse rounded-lg bg-sage lg:col-span-4" />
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
          <section
            aria-labelledby="order-title"
            className="surface mt-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-5 p-5 sm:p-7"
          >
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                Order request
              </p>
              <h1
                id="order-title"
                className="mt-2 [overflow-wrap:anywhere] font-mono text-2xl font-semibold text-forest sm:text-3xl"
              >
                {order.order_number}
              </h1>
              <p className="mt-2 text-sm text-ink-muted">
                Placed {formatDateTime(order.created_at)}
                <span aria-hidden> · </span>
                {order.items.length === 1 ? '1 item' : `${order.items.length} items`}
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <OrderStatusBadge status={order.status} />
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <Link
                  to={`/account/messages/${order.id}`}
                  className={buttonStyles({ variant: 'outline', size: 'sm' })}
                >
                  <MessageSquare aria-hidden className="size-4" /> Message seller
                </Link>
                <OrderActions
                  orderId={order.id}
                  status={order.status}
                  onNotice={setNotice}
                  layout="inline"
                />
              </div>
            </div>
          </section>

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

          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <section aria-labelledby="items-heading" className="min-w-0 lg:col-span-8">
              <h2 id="items-heading" className="text-lg font-semibold text-forest">
                Items
              </h2>
              <ul className="surface mt-3 divide-y divide-line px-5 sm:px-6">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 py-4">
                    <OrderThumb
                      productId={item.product_id}
                      name={item.product_name}
                      className="size-16"
                    />
                    <div className="min-w-0 flex-1">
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
            </section>

            <aside className="min-w-0 space-y-4 lg:col-span-4">
              <section aria-labelledby="seller-heading" className="surface p-5">
                <h2
                  id="seller-heading"
                  className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                >
                  Seller
                </h2>
                <div className="mt-3 flex items-center gap-3">
                  <span
                    aria-hidden
                    className="grid size-11 shrink-0 place-items-center rounded-xl bg-sage text-forest"
                  >
                    <Store className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="[overflow-wrap:anywhere] font-medium text-forest">
                      {sellers.loading ? (
                        <span
                          aria-hidden
                          className="inline-block h-4 w-28 animate-pulse rounded-lg bg-sage"
                        />
                      ) : (
                        sellers.nameFor(order.seller_id)
                      )}
                    </p>
                    {sellers.sellerFor(order.seller_id)?.city && (
                      <p className="text-sm text-ink-muted">
                        {sellers.sellerFor(order.seller_id)?.city}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/account/messages/${order.id}`}
                    className={buttonStyles({ variant: 'primary', size: 'sm' })}
                  >
                    <MessageSquare aria-hidden className="size-4" /> Message
                  </Link>
                  {sellers.sellerFor(order.seller_id) && (
                    <Link
                      to={`/sellers/${sellers.sellerFor(order.seller_id)!.slug}`}
                      className={buttonStyles({ variant: 'outline', size: 'sm' })}
                    >
                      <ExternalLink aria-hidden className="size-4" /> Storefront
                    </Link>
                  )}
                </div>
              </section>

              <section aria-label="Order information" className="surface p-5">
                <dl className="space-y-4">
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
                  Delivery address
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
