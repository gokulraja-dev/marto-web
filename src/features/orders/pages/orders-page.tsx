import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Info, PackageCheck } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Pagination } from '@/components/ui/pagination'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAllBuyerOrders } from '../api/use-orders'
import type { ActionNotice } from '../components/order-actions'
import { OrderCard } from '../components/order-card'
import { OrderStatusFilter } from '../components/order-status-filter'
import { FILTERS, readStatus, type StatusFilter } from '../order-filters'
import { useSellerNames } from '../use-seller-names'

const PAGE_SIZE = 8

/** `?page=` must be a positive integer; anything else is treated as the first page. */
function readPage(value: string | null) {
  return value !== null && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1
}

function listQuery(status: StatusFilter, page = 1) {
  const q = new URLSearchParams()
  if (status !== 'ALL') q.set('status', status)
  if (page > 1) q.set('page', String(page))
  const s = q.toString()
  return s ? `?${s}` : ''
}

const listHref = (status: StatusFilter, page = 1) => `/account/orders${listQuery(status, page)}`

function OrdersSkeleton() {
  return (
    <div aria-hidden className="mt-8 space-y-4">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-48 rounded-3xl" />
      ))}
    </div>
  )
}

const EMPTY_TEXT: Partial<Record<StatusFilter, string>> = {
  REQUESTED: 'Orders waiting for a seller’s response appear here.',
  ACCEPTED: 'Orders a seller has accepted appear here.',
  REJECTED: 'Orders a seller declined appear here.',
  DISPATCHED: 'Orders on their way to you appear here.',
  DELIVERED: 'Delivered orders waiting for your confirmation appear here.',
  COMPLETED: 'Orders you have confirmed as received appear here.',
  CANCELLED: 'Orders you cancelled appear here.',
}

/** Buyer-only (see router). Status filter and page live in the URL. */
export function OrdersPage() {
  useDocumentTitle('My orders')
  const [params] = useSearchParams()
  const status = readStatus(params.get('status'))
  const page = readPage(params.get('page'))
  const { data, isPending, isError, error, refetch, isFetching } = useAllBuyerOrders()
  const sellers = useSellerNames()
  const [notice, setNotice] = useState<ActionNotice>()
  const noticeRef = useRef<HTMLDivElement>(null)

  // Move focus to the outcome of cancel / confirm: the pressed button is usually gone by then.
  useEffect(() => {
    if (notice) noticeRef.current?.focus()
  }, [notice])

  const orders = useMemo(() => data?.orders ?? [], [data])
  const counts = useMemo(() => {
    const c = Object.fromEntries(FILTERS.map((f) => [f.value, 0])) as Record<StatusFilter, number>
    for (const o of orders) {
      c.ALL++
      if (o.status in c) c[o.status]++
    }
    return c
  }, [orders])

  const filtered = status === 'ALL' ? orders : orders.filter((o) => o.status === status)
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const outOfRange = filtered.length > 0 && page > totalPages
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const from = listQuery(status, page)

  const awaiting = counts.DELIVERED

  return (
    <Container className="py-10 sm:py-14">
      <Link
        to="/account"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Account
      </Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="mt-2 text-display font-semibold text-forest">My orders</h1>
          <p className="mt-2 max-w-xl text-ink-muted">
            {data && data.total > 0 ? (
              <>
                <span className="font-semibold text-forest">
                  {data.total === 1 ? '1 order' : `${data.total} orders`}
                </span>{' '}
                · track requests, follow what sellers are doing and confirm what you’ve received.
              </>
            ) : (
              'Track your requests, follow what sellers are doing and confirm what you’ve received.'
            )}
          </p>
        </div>
        {awaiting > 0 && status !== 'DELIVERED' && (
          <Link
            to={listHref('DELIVERED')}
            replace
            className="flex items-center gap-3 rounded-2xl bg-lime-200 px-4 py-3 text-sm text-forest ring-1 ring-lime-600/40 transition hover:bg-lime"
          >
            <PackageCheck aria-hidden className="size-5 shrink-0" />
            <span>
              <span className="font-semibold">
                {awaiting} {awaiting === 1 ? 'order needs' : 'orders need'} your confirmation
              </span>
              <span className="block text-xs text-forest/75">Delivered by the seller</span>
            </span>
          </Link>
        )}
      </div>

      {data && data.total > 0 && (
        <div className="mt-8">
          <OrderStatusFilter active={status} counts={counts} hrefFor={(s) => listHref(s)} />
        </div>
      )}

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

      {isPending ? (
        <OrdersSkeleton />
      ) : isError ? (
        <ErrorState
          className="mt-8"
          title="Couldn’t load your orders"
          onRetry={() => refetch()}
          retrying={isFetching}
        >
          {getErrorMessage(error)}
        </ErrorState>
      ) : data.total === 0 ? (
        <EmptyState
          className="mt-8"
          illustration="orders"
          title="You haven’t placed any orders yet"
          action={
            <Link to="/" className={buttonStyles({ variant: 'primary' })}>
              Browse products
            </Link>
          }
        >
          Orders you request from sellers appear here, with their status and a conversation for each
          one.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState
          className="mt-8"
          size="compact"
          illustration="orders"
          title={`No ${status.toLowerCase()} orders`}
          action={
            <Link to="/account/orders" className={buttonStyles({ variant: 'outline' })}>
              Show all orders
            </Link>
          }
        >
          {EMPTY_TEXT[status]}
        </EmptyState>
      ) : outOfRange ? (
        <EmptyState
          className="mt-8"
          size="compact"
          title="That page doesn’t exist"
          action={
            <Link
              to={listHref(status, totalPages)}
              className={buttonStyles({ variant: 'primary' })}
            >
              Go to the last page
            </Link>
          }
        />
      ) : (
        <>
          <p aria-live="polite" className="mt-6 flex items-center gap-1.5 text-sm text-ink-muted">
            <Info aria-hidden className="size-3.5 text-ink-subtle" />
            Showing {visible.length} of {filtered.length}{' '}
            {status === 'ALL' ? 'orders' : `${status.toLowerCase()} orders`}, newest first
          </p>
          <ul className="mt-4 space-y-4">
            {visible.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                sellerName={sellers.nameFor(order.seller_id)}
                sellerLoading={sellers.loading}
                from={from}
                onNotice={setNotice}
              />
            ))}
          </ul>
          <Pagination
            className="mt-10"
            page={page}
            totalPages={totalPages}
            hrefFor={(p) => listHref(status, p)}
          />
        </>
      )}
    </Container>
  )
}
