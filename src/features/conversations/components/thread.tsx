import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/empty-state'
import { useOrder } from '@/features/orders'
import { isNotFound, getErrorMessage } from '@/lib/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useMarkRead, useMessages, useSendMessage } from '../api/use-conversations'
import { useBuyerSkin } from '../skin'
import { useTabVisible } from '../use-tab-visible'
import { MessageComposer } from './message-composer'
import { MessageList } from './message-list'
import { ThreadHeader } from './thread-header'

const CLOSED = new Set(['REJECTED', 'CANCELLED', 'COMPLETED'])

function ThreadSkeleton() {
  return (
    <div aria-hidden className="flex-1 space-y-4 px-6 py-6">
      <div className="h-12 w-2/3 animate-pulse rounded-lg bg-sage" />
      <div className="ml-auto h-12 w-1/2 animate-pulse rounded-lg bg-sage" />
      <div className="h-12 w-3/5 animate-pulse rounded-lg bg-sage" />
    </div>
  )
}

/** One conversation. Render with `key={orderId}` so per-thread state resets on navigation. */
export function Thread({ orderId }: { orderId: number }) {
  const user = useAuthStore((s) => s.user)
  const messagesQuery = useMessages(orderId)
  const orderQuery = useOrder(orderId)
  const send = useSendMessage(orderId)
  const markRead = useMarkRead(orderId)
  const visible = useTabVisible()
  const buyer = useBuyerSkin()
  // Ids already offered to PATCH /read, so the same unread messages are never re-sent.
  const attempted = useRef(new Set<number>())

  const messages = messagesQuery.data
  const userId = user?.id
  const unreadIds = useMemo(
    () =>
      userId === undefined
        ? []
        : (messages ?? []).filter((m) => !m.is_read && m.sender_id !== userId).map((m) => m.id),
    [messages, userId],
  )

  const { mutate: markReadMutate, isPending: markReadPending } = markRead
  useEffect(() => {
    // Only while the tab is visible, only for incoming unread messages not yet offered, and
    // never two requests at once.
    if (!visible || markReadPending || unreadIds.every((id) => attempted.current.has(id))) return
    unreadIds.forEach((id) => attempted.current.add(id))
    markReadMutate(unreadIds)
  }, [visible, markReadPending, unreadIds, markReadMutate])

  if (userId === undefined) return null
  if (isNotFound(messagesQuery.error) || isNotFound(orderQuery.error)) {
    return (
      <div className="p-6">
        <EmptyState title="Conversation not found">
          We couldn’t find this order in your account.
          <div>
            <Link
              to="/account/messages"
              className="mt-3 inline-block font-medium text-forest underline"
            >
              Back to messages
            </Link>
          </div>
        </EmptyState>
      </div>
    )
  }

  const order = orderQuery.data
  return (
    <div className="flex h-full min-h-0 flex-col">
      <ThreadHeader orderId={orderId} order={order} />
      {order && CLOSED.has(order.status) && (
        <p
          className={
            buyer
              ? 'border-b border-line bg-mist px-4 py-2 text-xs text-ink-muted sm:px-6'
              : 'border-b border-line bg-sage/40 px-4 py-2 text-sm text-ink-muted sm:px-6'
          }
        >
          This order is {order.status.toLowerCase()}. You can still send messages here.
        </p>
      )}
      {messagesQuery.isPending ? (
        <ThreadSkeleton />
      ) : !messages ? (
        <div className="flex-1 p-6">
          <EmptyState title="Couldn’t load this conversation" alert>
            {getErrorMessage(messagesQuery.error)}{' '}
            <button
              onClick={() => void messagesQuery.refetch()}
              className="font-medium text-forest underline"
            >
              Try again
            </button>
          </EmptyState>
        </div>
      ) : messages.length === 0 ? (
        <div
          className={
            buyer
              ? 'grid flex-1 place-items-center bg-canvas px-6 text-center'
              : 'grid flex-1 place-items-center px-6 text-center'
          }
        >
          <div>
            <p className="font-medium text-forest">No messages yet</p>
            <p className="mt-1 text-sm text-ink-muted">
              {buyer
                ? 'Say hello: ask about quantities, delivery or payment.'
                : 'Say hello to start the conversation.'}
            </p>
          </div>
        </div>
      ) : (
        <MessageList messages={messages} userId={userId} />
      )}
      {messagesQuery.isError && messages && (
        <p
          role="status"
          className="border-t border-line bg-sage/40 px-4 py-2 text-sm text-ink-muted"
        >
          Couldn’t refresh messages. Trying again shortly.
        </p>
      )}
      <MessageComposer onSend={(text) => send.mutateAsync(text)} />
    </div>
  )
}
