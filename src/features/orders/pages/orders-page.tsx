import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useBuyerOrders } from '../api/use-orders'
import { OrderCard } from '../components/order-card'
import { OrdersPagination } from '../components/orders-pagination'
import { useSellerNames } from '../use-seller-names'

/** `?page=` must be a positive integer; anything else is treated as the first page. */
function readPage(value: string | null) {
  return value !== null && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1
}

const pageHref = (page: number) => (page <= 1 ? '/account/orders' : `/account/orders?page=${page}`)

function Skeleton() {
  return (
    <div aria-hidden className="mt-10 space-y-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-44 animate-pulse bg-sage" />
      ))}
    </div>
  )
}

/** Buyer-only (see router). Backend page-based pagination; the page lives in the URL. */
export function OrdersPage() {
  useDocumentTitle('My orders')
  const [params] = useSearchParams()
  const page = readPage(params.get('page'))
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useBuyerOrders(page)
  const sellers = useSellerNames()

  const outOfRange =
    !!data && data.items.length === 0 && data.total_pages > 0 && page > data.total_pages
  const from = page > 1 ? `?page=${page}` : ''

  return (
    <Container className="py-12 sm:py-16">
      <Link
        to="/account"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Account
      </Link>
      <div className="mt-6">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your account</p>
        <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">My orders</h1>
        {data && data.total > 0 && (
          <p className="mt-3 text-sm text-ink-muted">
            {data.total === 1 ? '1 order' : `${data.total} orders`}, newest first
          </p>
        )}
      </div>

      {isPending ? (
        <Skeleton />
      ) : isError ? (
        <div className="mt-10">
          <EmptyState title="Couldn’t load your orders" alert>
            {getErrorMessage(error)}{' '}
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        </div>
      ) : outOfRange ? (
        <div className="mt-10">
          <EmptyState title="That page doesn’t exist">
            You have {data.total_pages === 1 ? '1 page' : `${data.total_pages} pages`} of orders.
            <div>
              <Link
                to={pageHref(data.total_pages)}
                className={`${buttonStyles({ variant: 'accent' })} mt-4`}
              >
                Go to the last page
              </Link>
            </div>
          </EmptyState>
        </div>
      ) : data.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="You haven’t placed any orders yet">
            Orders you request from sellers will appear here.
            <div>
              <Link to="/" className={`${buttonStyles({ variant: 'accent' })} mt-4`}>
                Browse products
              </Link>
            </div>
          </EmptyState>
        </div>
      ) : (
        <div aria-busy={isPlaceholderData} className={isPlaceholderData ? 'opacity-60' : undefined}>
          <ul className="mt-10 space-y-5">
            {data.items.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                sellerName={sellers.nameFor(order.seller_id)}
                sellerLoading={sellers.loading}
                from={from}
              />
            ))}
          </ul>
          <OrdersPagination page={data.page} totalPages={data.total_pages} hrefFor={pageHref} />
        </div>
      )}
    </Container>
  )
}
