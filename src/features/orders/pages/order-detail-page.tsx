import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Hash,
  MapPin,
  MessageSquare,
  StickyNote,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateTime } from '@/lib/date'
import { getErrorMessage, isNotFound } from '@/lib/errors'
import { cn } from '@/lib/cn'
import { formatPrice, formatQuantity } from '@/lib/format'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useOrder } from '../api/use-orders'
import { BuyerOrderProgress } from '../components/buyer-order-progress'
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

function DetailSkeleton() {
  return (
    <div aria-hidden className="mt-6 space-y-6">
      <Skeleton className="h-44 rounded-3xl" />
      <Skeleton className="h-32 rounded-3xl" />
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-96 rounded-3xl lg:col-span-8" />
        <Skeleton className="h-72 rounded-3xl lg:col-span-4" />
      </div>
    </div>
  )
}

const card = 'rounded-3xl bg-paper shadow-card ring-1 ring-line'

function SideCard({
  title,
  icon: Icon,
  children,
  id,
}: {
  title: string
  icon: typeof MapPin
  children: React.ReactNode
  id: string
}) {
  return (
    <section aria-labelledby={id} className={cn(card, 'p-5')}>
      <h2 id={id} className="flex items-center gap-2 text-sm font-semibold text-forest">
        <Icon aria-hidden className="size-4 text-ink-subtle" /> {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

/** Buyer-only (see router). Shows the order exactly as the backend stored it. */
export function OrderDetailPage() {
  const params = useParams()
  const location = useLocation()
  const orderId = readOrderId(params.orderId)
  const back = `/account/orders${readFrom(location.state)}`
  const { data: order, isPending, isError, error, refetch, isFetching } = useOrder(orderId)
  const sellers = useSellerNames()
  const [notice, setNotice] = useState<ActionNotice>()
  const noticeRef = useRef<HTMLDivElement>(null)

  useDocumentTitle(order ? `Order ${order.order_number}` : 'Order details')
  // Move focus to the outcome: the button that was pressed is usually gone by now.
  useEffect(() => {
    if (notice) noticeRef.current?.focus()
  }, [notice])

  const notFound = orderId === undefined || (isError && isNotFound(error))
  const seller = order ? sellers.sellerFor(order.seller_id) : undefined
  const sellerName = order ? sellers.nameFor(order.seller_id) : 'Seller'

  return (
    <Container className="py-10 sm:py-14">
      <Link
        to={back}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> My orders
      </Link>

      {notFound ? (
        <EmptyState
          className="mt-8"
          illustration="orders"
          title="Order not found"
          action={
            <Link to="/account/orders" className={buttonStyles({ variant: 'primary' })}>
              Back to my orders
            </Link>
          }
        >
          We couldn’t find this order in your account.
        </EmptyState>
      ) : isPending ? (
        <DetailSkeleton />
      ) : isError ? (
        <ErrorState
          className="mt-8"
          title="Couldn’t load this order"
          onRetry={() => refetch()}
          retrying={isFetching}
        >
          {getErrorMessage(error)}
        </ErrorState>
      ) : (
        <>
          <section
            aria-labelledby="order-title"
            className={cn(
              card,
              'mt-5 flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between',
            )}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <p className="eyebrow">Order request</p>
                <OrderStatusBadge status={order.status} />
              </div>
              <h1
                id="order-title"
                className="mt-3 font-mono text-2xl font-semibold text-forest [overflow-wrap:anywhere] sm:text-3xl"
              >
                {order.order_number}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
                <span>Placed {formatDateTime(order.created_at)}</span>
                <span aria-hidden>·</span>
                <span>{order.items.length === 1 ? '1 item' : `${order.items.length} items`}</span>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Avatar name={sellerName} src={seller?.logo_url} size="xs" shape="square" />
                  <span className="font-medium text-forest">
                    {sellers.loading ? 'Loading seller…' : sellerName}
                  </span>
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/account/messages/${order.id}`}
                className={buttonStyles({ variant: 'primary', size: 'md' })}
              >
                <MessageSquare aria-hidden className="size-4" /> Message seller
              </Link>
              <OrderActions
                orderId={order.id}
                orderNumber={order.order_number}
                status={order.status}
                onNotice={setNotice}
                layout="page"
              />
            </div>
          </section>

          <div
            ref={noticeRef}
            tabIndex={-1}
            role={notice?.kind === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className="mt-5 outline-none empty:hidden"
          >
            {notice && (
              <p
                className={
                  notice.kind === 'error'
                    ? 'rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger ring-1 ring-danger/20'
                    : 'rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success'
                }
              >
                {notice.message}
              </p>
            )}
          </div>

          <section aria-labelledby="progress-title" className={cn(card, 'mt-5 p-5 sm:p-7')}>
            <h2 id="progress-title" className="sr-only">
              Progress
            </h2>
            <BuyerOrderProgress status={order.status} createdAt={order.created_at} />
          </section>

          <div className="mt-5 grid gap-5 lg:grid-cols-12">
            <section
              aria-labelledby="items-heading"
              className={cn(card, 'min-w-0 self-start overflow-hidden lg:col-span-8')}
            >
              <div className="flex items-baseline justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-6">
                <h2 id="items-heading" className="text-title font-semibold text-forest">
                  Products
                </h2>
                <p className="text-sm text-ink-muted">
                  {order.items.length === 1 ? '1 line' : `${order.items.length} lines`}
                </p>
              </div>
              <ul className="mt-2 divide-y divide-line px-5 sm:px-7">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 py-4">
                    <OrderThumb
                      productId={item.product_id}
                      name={item.product_name}
                      className="size-16 sm:size-18"
                    />
                    <div className="min-w-0 flex-1">
                      {item.product_id !== null ? (
                        <Link
                          to={`/products/${item.product_id}`}
                          className="font-medium text-forest [overflow-wrap:anywhere] hover:underline"
                        >
                          {item.product_name}
                        </Link>
                      ) : (
                        <p className="font-medium text-forest [overflow-wrap:anywhere]">
                          {item.product_name}
                        </p>
                      )}
                      <p className="mt-0.5 text-sm text-ink-muted tabular-nums">
                        {formatQuantity(item.quantity)} {item.unit}
                        {item.unit_price !== null && ` × ${formatPrice(item.unit_price)}`}
                      </p>
                    </div>
                    <p className="shrink-0 text-right font-semibold text-forest tabular-nums">
                      {item.line_total === null ? (
                        <span className="text-sm font-medium">Price on request</span>
                      ) : (
                        formatPrice(item.line_total)
                      )}
                    </p>
                  </li>
                ))}
              </ul>

              {/* Only figures from the order: no delivery fee or tax exists in the API. */}
              <dl className="space-y-2.5 border-t border-line bg-mist/50 px-5 py-5 text-sm sm:px-7">
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Delivery</dt>
                  <dd className="text-right text-charcoal">Agreed with the seller</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Payment</dt>
                  <dd className="text-right text-charcoal">
                    Arranged directly · not collected by Marto
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-line-strong pt-3">
                  <dt className="font-semibold text-forest">Order total</dt>
                  <dd className="text-2xl font-semibold tracking-tight text-forest tabular-nums">
                    {order.total_amount === null ? (
                      <span className="text-base">Price on request</span>
                    ) : (
                      formatPrice(order.total_amount)
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            <aside className="min-w-0 space-y-5 lg:col-span-4">
              <section aria-labelledby="seller-heading" className={cn(card, 'p-5')}>
                <h2 id="seller-heading" className="text-sm font-semibold text-forest">
                  Seller
                </h2>
                <div className="mt-3 flex items-center gap-3">
                  <Avatar name={sellerName} src={seller?.logo_url} size="lg" shape="square" />
                  <div className="min-w-0">
                    <p className="font-semibold text-forest [overflow-wrap:anywhere]">
                      {sellers.loading ? (
                        <span
                          aria-hidden
                          className="inline-block h-4 w-28 animate-pulse rounded-lg bg-mist"
                        />
                      ) : (
                        sellerName
                      )}
                    </p>
                    {seller && (seller.city || seller.state) && (
                      <p className="text-sm text-ink-muted">
                        {[seller.city, seller.state].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/account/messages/${order.id}`}
                    className={buttonStyles({ variant: 'secondary', size: 'sm' })}
                  >
                    <MessageSquare aria-hidden className="size-4" /> Message
                  </Link>
                  {seller && (
                    <Link
                      to={`/sellers/${seller.slug}`}
                      className={buttonStyles({ variant: 'outline', size: 'sm' })}
                    >
                      <ExternalLink aria-hidden className="size-4" /> Storefront
                    </Link>
                  )}
                </div>
              </section>

              <SideCard id="address-heading" title="Delivery address" icon={MapPin}>
                <OrderAddress order={order} />
                <p className="mt-3 text-xs text-ink-muted">
                  Saved with the order. Editing your address book doesn’t change it.
                </p>
              </SideCard>

              <SideCard id="info-heading" title="Order information" icon={Hash}>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-muted">Order number</dt>
                    <dd className="font-mono text-forest [overflow-wrap:anywhere]">
                      {order.order_number}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="flex items-center gap-1.5 text-ink-muted">
                      <Calendar aria-hidden className="size-3.5" /> Placed
                    </dt>
                    <dd className="text-right text-forest">{formatDateTime(order.created_at)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-muted">Last updated</dt>
                    <dd className="text-right text-forest">{formatDateTime(order.updated_at)}</dd>
                  </div>
                </dl>
              </SideCard>

              {order.notes && (
                <SideCard id="notes-heading" title="Your notes" icon={StickyNote}>
                  <p className="text-sm whitespace-pre-wrap text-charcoal [overflow-wrap:anywhere]">
                    {order.notes}
                  </p>
                </SideCard>
              )}
            </aside>
          </div>
        </>
      )}
    </Container>
  )
}
