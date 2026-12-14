import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/empty-state'
import { useSellerNames } from '@/features/orders'
import { getErrorMessage } from '@/lib/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useConversationOrders, useConversations } from '../api/use-conversations'
import { ConversationRow } from './conversation-row'

function Skeleton() {
  return (
    <div aria-hidden className="space-y-px">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-lg bg-sage/60" />
      ))}
    </div>
  )
}

/**
 * The conversations API has only ids, so the other side is labelled from what we can verify:
 * a buyer sees the seller's name (from the order's seller id, via public discovery, else
 * "Seller"); a seller sees "Buyer" because no buyer name is available anywhere.
 */
export function ConversationList({ activeOrderId }: { activeOrderId: number | undefined }) {
  const role = useAuthStore((s) => s.user?.role)
  const { data, isPending, isError, error, refetch } = useConversations()
  const { ordersById, loading: ordersLoading } = useConversationOrders()
  const sellers = useSellerNames()

  if (isPending) return <Skeleton />
  if (isError) {
    return (
      <div className="p-4">
        <EmptyState title="Couldn’t load conversations" alert>
          {getErrorMessage(error)}{' '}
          <button onClick={() => refetch()} className="font-medium text-forest underline">
            Try again
          </button>
        </EmptyState>
      </div>
    )
  }
  if (data.length === 0) {
    return (
      <div className="p-4">
        <EmptyState title="No conversations yet.">
          {role === 'BUYER' ? (
            <>
              Conversations start from your orders.
              <div>
                <Link
                  to="/account/orders"
                  className={`${buttonStyles({ variant: 'accent' })} mt-4`}
                >
                  My orders
                </Link>
              </div>
            </>
          ) : (
            'Conversations appear here once a buyer places an order with you.'
          )}
        </EmptyState>
      </div>
    )
  }

  return (
    <ul aria-label="Conversations">
      {data.map((c) => {
        const order = ordersById.get(c.order_id)
        const isBuyer = role === 'BUYER'
        return (
          <ConversationRow
            key={c.id}
            conversation={c}
            order={order}
            participant={
              isBuyer && order ? sellers.nameFor(order.seller_id) : isBuyer ? 'Seller' : 'Buyer'
            }
            participantLoading={isBuyer && !!order && sellers.loading}
            active={c.order_id === activeOrderId}
          />
        )
      })}
      {ordersLoading && <li aria-hidden className="h-1" />}
    </ul>
  )
}
