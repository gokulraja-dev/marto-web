import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { OrderStatusBadge, useSellerNames, type Order } from '@/features/orders'
import { useAuthStore } from '@/stores/auth-store'

interface Props {
  orderId: number
  /** Undefined while loading or when the order couldn't be read. */
  order: Order | undefined
}

/**
 * Order context for a thread. A buyer gets the seller's name and a link to the order; a seller
 * gets "Buyer" (no buyer name exists in the API) and plain text, since there is no seller
 * order-details page.
 */
export function ThreadHeader({ orderId, order }: Props) {
  const role = useAuthStore((s) => s.user?.role)
  const sellers = useSellerNames()
  const isBuyer = role === 'BUYER'

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3 sm:px-6">
      <div className="min-w-0">
        <Link
          to="/account/messages"
          className="mb-1 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-forest lg:hidden"
        >
          <ArrowLeft aria-hidden className="size-4" /> All conversations
        </Link>
        <h2 className="[overflow-wrap:anywhere] font-mono text-base font-medium text-forest">
          {order?.order_number ?? `Order #${orderId}`}
        </h2>
        <p className="text-sm text-ink-muted">
          {isBuyer ? (
            order ? (
              sellers.loading ? (
                <span
                  aria-hidden
                  className="inline-block h-4 w-24 animate-pulse rounded-lg bg-sage"
                />
              ) : (
                sellers.nameFor(order.seller_id)
              )
            ) : (
              'Seller'
            )
          ) : (
            'Buyer'
          )}
        </p>
      </div>
      <div className="flex items-center gap-3">
        {order && <OrderStatusBadge status={order.status} />}
        {isBuyer && (
          <Link
            to={`/account/orders/${orderId}`}
            className="text-sm font-medium text-forest underline underline-offset-4 hover:text-forest-700"
          >
            View order
          </Link>
        )}
      </div>
    </header>
  )
}
