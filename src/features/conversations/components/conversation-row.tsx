import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/avatar'
import { OrderStatusBadge, type Order } from '@/features/orders'
import { cn } from '@/lib/cn'
import { formatDate, formatDateTime, formatTime, dayKey } from '@/lib/date'
import { useBuyerSkin } from '../skin'
import type { Conversation } from '../types'

interface Props {
  conversation: Conversation
  /** Undefined when the order isn't in the loaded order window: a fallback label is used. */
  order: Order | undefined
  /** "Seller" / "Buyer" / a resolved seller name. */
  participant: string
  participantLoading: boolean
  active: boolean
  /** Seller logo (buyer side only), from public discovery. */
  avatarSrc?: string | null
}

/** Time today, otherwise the date: compact "last activity" for the buyer list. */
function shortWhen(value: string) {
  return dayKey(value) === dayKey(new Date().toISOString()) ? formatTime(value) : formatDate(value)
}

export function ConversationRow({
  conversation,
  order,
  participant,
  participantLoading,
  active,
  avatarSrc,
}: Props) {
  const buyer = useBuyerSkin()
  const orderLabel = order?.order_number ?? `Order #${conversation.order_id}`

  if (buyer) {
    return (
      <li>
        <Link
          to={`/account/messages/${conversation.order_id}`}
          aria-current={active ? 'page' : undefined}
          className={cn(
            'relative flex items-start gap-3 rounded-2xl px-3 py-3 transition-colors',
            active ? 'bg-paper shadow-card ring-1 ring-line' : 'hover:bg-paper/70',
          )}
        >
          {active && (
            <span
              aria-hidden
              className="absolute top-3 bottom-3 left-0 w-1 rounded-full bg-forest"
            />
          )}
          <Avatar name={participant} src={avatarSrc} size="lg" shape="square" />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate font-semibold text-forest">
                {participantLoading ? (
                  <span
                    aria-hidden
                    className="inline-block h-4 w-24 animate-pulse rounded-lg bg-sage"
                  />
                ) : (
                  participant
                )}
              </span>
              <time
                dateTime={conversation.updated_at}
                title={`Last activity ${formatDateTime(conversation.updated_at)}`}
                className="shrink-0 text-xs text-ink-muted"
              >
                {shortWhen(conversation.updated_at)}
              </time>
            </span>
            <span className="mt-0.5 block truncate font-mono text-xs text-ink-muted">
              {orderLabel}
            </span>
            {order && (
              <span className="mt-1.5 block">
                <OrderStatusBadge status={order.status} />
              </span>
            )}
          </span>
        </Link>
      </li>
    )
  }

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
            {orderLabel}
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
