import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAllBuyerOrders } from '../api/use-orders'
import type { ActionNotice } from '../components/order-actions'
import { OrderCard } from '../components/order-card'
import { OrderStatusFilter } from '../components/order-status-filter'
import { FILTERS, readStatus, type StatusFilter } from '../order-filters'
import { OrdersPagination } from '../components/orders-pagination'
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

function Skeleton() {
  return (
    <div aria-hidden className="mt-8 space-y-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-60 animate-pulse rounded-2xl bg-sage" />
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
  const { data, isPending, isError, error, refetch } = useAllBuyerOrders()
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

  return (
    <Container className="py-10 sm:py-14">
      <Link
        to="/account"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Account
      </Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your account</p>
          <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">My orders</h1>
          <p className="mt-3 max-w-xl text-ink-muted">
            Track your requests, follow what sellers are doing and confirm what you have received.
            {data && data.total > 0 && (
              <span className="font-medium text-forest">
                {' '}
                {data.total === 1 ? '1 order' : `${data.total} orders`} in total.
              </span>
            )}
          </p>
        </div>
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
                ? 'rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger'
                : 'surface-muted px-4 py-3 text-sm text-forest'
            }
          >
            {notice.message}
          </p>
        )}
      </div>

      {isPending ? (
        <Skeleton />
      ) : isError ? (
        <div className="mt-8">
          <EmptyState title="Couldn’t load your orders" alert>
            {getErrorMessage(error)}{' '}
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        </div>
      ) : data.total === 0 ? (
        <div className="mt-8">
          <EmptyState title="You haven’t placed any orders yet">
            Orders you request from sellers will appear here.
            <div>
              <Link to="/" className={`${buttonStyles({ variant: 'accent' })} mt-4`}>
                Browse products
              </Link>
            </div>
          </EmptyState>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState title={`No ${status.toLowerCase()} orders`}>
            {EMPTY_TEXT[status]}
            <div>
              <Link to="/account/orders" className={`${buttonStyles({ variant: 'outline' })} mt-4`}>
                Show all orders
              </Link>
            </div>
          </EmptyState>
        </div>
      ) : outOfRange ? (
        <div className="mt-8">
          <EmptyState title="That page doesn’t exist">
            <Link
              to={listHref(status, totalPages)}
              className={`${buttonStyles({ variant: 'accent' })} mt-4`}
            >
              Go to the last page
            </Link>
          </EmptyState>
        </div>
      ) : (
        <>
          <p aria-live="polite" className="mt-6 text-sm text-ink-muted">
            Showing {visible.length} of {filtered.length}{' '}
            {status === 'ALL' ? 'orders' : `${status.toLowerCase()} orders`}, newest first
          </p>
          <ul className="mt-4 space-y-5">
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
          <OrdersPagination
            page={page}
            totalPages={totalPages}
            hrefFor={(p) => listHref(status, p)}
          />
        </>
      )}
    </Container>
  )
}
