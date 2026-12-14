import { Link } from 'react-router-dom'
import { OrderStatusBadge, type Order } from '@/features/orders'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/date'
import type { Conversation } from '../types'

interface Props {
  conversation: Conversation
  /** Undefined when the order isn't in the loaded order window: a fallback label is used. */
  order: Order | undefined
  /** "Seller" / "Buyer" / a resolved seller name. */
  participant: string
  participantLoading: boolean
  active: boolean
}

export function ConversationRow({
  conversation,
  order,
  participant,
  participantLoading,
  active,
}: Props) {
  return (
    <li>
      <Link
        to={`/account/messages/${conversation.order_id}`}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'block border-b border-line px-5 py-4 transition-colors',
          active ? 'bg-sage/80' : 'hover:bg-sage/40',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 [overflow-wrap:anywhere] font-mono text-sm font-medium text-forest">
            {order?.order_number ?? `Order #${conversation.order_id}`}
          </p>
          {order && (
            <OrderStatusBadge
              status={order.status}
              className="shrink-0 !px-2 !py-0.5 !text-[10px]"
            />
          )}
        </div>
        <p className="mt-1 [overflow-wrap:anywhere] text-sm text-charcoal">
          {participantLoading ? (
            <span aria-hidden className="inline-block h-4 w-24 animate-pulse rounded-lg bg-sage" />
          ) : (
            participant
          )}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Last activity {formatDateTime(conversation.updated_at)}
        </p>
      </Link>
    </li>
  )
}
