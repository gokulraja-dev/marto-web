import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { useSellerNames } from '@/features/orders'
import { getErrorMessage } from '@/lib/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useConversationOrders, useConversations } from '../api/use-conversations'
import { useBuyerSkin } from '../skin'
import { ConversationRow } from './conversation-row'

function Skeleton() {
  const buyer = useBuyerSkin()
  return (
    <div aria-hidden className={buyer ? 'space-y-2 p-3' : 'space-y-px'}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={
            buyer
              ? 'h-20 animate-pulse rounded-2xl bg-sage/60'
              : 'h-24 animate-pulse rounded-lg bg-sage/60'
          }
        />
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
  const { data, isPending, isError, error, refetch, isFetching } = useConversations()
  const { ordersById, loading: ordersLoading } = useConversationOrders()
  const sellers = useSellerNames()
  const buyer = useBuyerSkin()

  if (isPending) return <Skeleton />
  if (isError && buyer) {
    return (
      <ErrorState
        className="m-3"
        size="compact"
        title="Couldn’t load conversations"
        onRetry={() => refetch()}
        retrying={isFetching}
      >
        {getErrorMessage(error)}
      </ErrorState>
    )
  }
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
  if (data.length === 0 && buyer) {
    return (
      <EmptyState
        className="m-3"
        size="compact"
        illustration="chat"
        title="No conversations yet"
        action={
          <Link to="/account/orders" className={buttonStyles({ variant: 'primary', size: 'sm' })}>
            My orders
          </Link>
        }
      >
        Every order you place opens a conversation with its seller.
      </EmptyState>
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
    <ul aria-label="Conversations" className={buyer ? 'space-y-1 p-2 sm:p-3' : undefined}>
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
            avatarSrc={isBuyer && order ? sellers.sellerFor(order.seller_id)?.logo_url : undefined}
            active={c.order_id === activeOrderId}
          />
        )
      })}
      {ordersLoading && <li aria-hidden className="h-1" />}
    </ul>
  )
}
