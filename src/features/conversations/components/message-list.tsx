import { Fragment, useLayoutEffect, useRef } from 'react'
import { dayKey, formatDate } from '@/lib/date'
import type { Message } from '../types'
import { MessageBubble } from './message-bubble'

const NEAR_BOTTOM_PX = 80

interface Props {
  messages: Message[]
  userId: number
}

/**
 * Chronological thread. It follows new messages only when the reader is already at the bottom
 * (or the newest message is their own); otherwise it leaves the scroll position alone.
 */
export function MessageList({ messages, userId }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const nearBottom = useRef(true)
  const lastSeenId = useRef<number | undefined>(undefined)

  const last = messages.at(-1)
  useLayoutEffect(() => {
    const el = scroller.current
    if (!el || !last || last.id === lastSeenId.current) return
    const first = lastSeenId.current === undefined
    lastSeenId.current = last.id
    if (first || nearBottom.current || last.sender_id === userId) el.scrollTop = el.scrollHeight
  }, [last, userId])

  // "Seen" goes under my most recent message that the other person has read.
  const seenId = [...messages].reverse().find((m) => m.sender_id === userId && m.is_read)?.id

  return (
    <div
      ref={scroller}
      role="log"
      aria-label="Messages"
      aria-live="polite"
      aria-relevant="additions"
      tabIndex={0}
      onScroll={(e) => {
        const el = e.currentTarget
        nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX
      }}
      className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
    >
      {messages.map((m, i) => {
        const newDay = i === 0 || dayKey(messages[i - 1].created_at) !== dayKey(m.created_at)
        return (
          <Fragment key={m.id}>
            {newDay && (
              <p className="pt-2 text-center font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                {formatDate(m.created_at)}
              </p>
            )}
            <MessageBubble message={m} mine={m.sender_id === userId} seen={m.id === seenId} />
          </Fragment>
        )
      })}
    </div>
  )
}
