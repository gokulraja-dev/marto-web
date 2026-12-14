import { Link, useSearchParams } from 'react-router-dom'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { OrdersPagination } from '@/features/orders'
import { getErrorMessage, isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import type { OrderStatus } from '@/types/order'
import { useSellerOrderList } from '../api/use-seller-orders'
import { OrderStatusFilter } from '../components/order-status-filter'
import { statusLabel } from '../status-label'
import { buildQuery } from '../query'
import { SellerOrderCard } from '../components/seller-order-card'
import { ORDER_STATUSES } from '../types'

/** Anything that isn't a real status means "all orders" (and no `status` is sent). */
function readStatus(value: string | null): OrderStatus | undefined {
  return ORDER_STATUSES.find((s) => s === value)
}

/** Anything that isn't a positive integer is page 1. */
function readPage(value: string | null) {
  return value !== null && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1
}

/** Seller-only (see router). Filter and page live in the URL; the server does the paging. */
export function SellerOrdersPage() {
  useDocumentTitle('Orders')
  const [params] = useSearchParams()
  const status = readStatus(params.get('status'))
  const page = readPage(params.get('page'))
  const orders = useSellerOrderList(page, status)
  const from = buildQuery(status, page)

  return (
    <Container className="py-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your store</p>
      <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">Orders</h1>
      <p className="mt-4 max-w-2xl text-ink-muted">
        Manage the orders customers send you: accept or reject new requests, then dispatch and
        deliver them. Payment and delivery terms are agreed with the buyer directly.
      </p>

      <div className="mt-8">
        <OrderStatusFilter current={status} hrefFor={(s) => `/seller/orders${buildQuery(s, 1)}`} />
      </div>

      <div className="mt-8">
        {orders.isPending ? (
          <div aria-hidden className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-lg bg-sage" />
            ))}
          </div>
        ) : orders.isError ? (
          isNotFound(orders.error) ? (
            <EmptyState title="Set up your store profile first">
              You need a store profile before you can receive orders.{' '}
              <Link to="/seller/profile" className="font-medium text-forest underline">
                Go to store profile
              </Link>
            </EmptyState>
          ) : (
            <EmptyState title="Couldn’t load your orders" alert>
              {getErrorMessage(orders.error)}{' '}
              <button
                onClick={() => void orders.refetch()}
                className="font-medium text-forest underline"
              >
                Try again
              </button>
            </EmptyState>
          )
        ) : orders.data.items.length === 0 && orders.data.total > 0 ? (
          <EmptyState title="That page doesn’t exist">
            There are {orders.data.total_pages} {orders.data.total_pages === 1 ? 'page' : 'pages'}{' '}
            of orders.{' '}
            <Link
              to={`/seller/orders${buildQuery(status, orders.data.total_pages)}`}
              className="font-medium text-forest underline"
            >
              Go to the last page
            </Link>
          </EmptyState>
        ) : orders.data.items.length === 0 ? (
          <EmptyState
            title={status ? `No ${statusLabel(status).toLowerCase()} orders` : 'No orders yet'}
          >
            {status ? (
              <>
                None of your orders are {statusLabel(status).toLowerCase()}.{' '}
                <Link to="/seller/orders" className="font-medium text-forest underline">
                  Show all orders
                </Link>
              </>
            ) : (
              'When a buyer sends you an order request, it will appear here.'
            )}
          </EmptyState>
        ) : (
          <>
            <p className="text-sm text-ink-muted" aria-live="polite">
              {orders.data.total} {orders.data.total === 1 ? 'order' : 'orders'}
              {status && ` · ${statusLabel(status)}`}
            </p>
            <ul
              className={`mt-4 space-y-4 transition-opacity ${orders.isPlaceholderData ? 'opacity-60' : ''}`}
              aria-busy={orders.isPlaceholderData}
            >
              {orders.data.items.map((o) => (
                <SellerOrderCard key={o.id} order={o} from={from} />
              ))}
            </ul>
            <OrdersPagination
              page={orders.data.page}
              totalPages={orders.data.total_pages}
              hrefFor={(p) => `/seller/orders${buildQuery(status, p)}`}
            />
          </>
        )}
      </div>
    </Container>
  )
}
