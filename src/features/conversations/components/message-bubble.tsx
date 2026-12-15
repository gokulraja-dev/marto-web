import { Check, CheckCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatDateTime, formatTime } from '@/lib/date'
import { useBuyerSkin } from '../skin'
import type { Message } from '../types'

interface Props {
  message: Message
  mine: boolean
  /** Show "Seen" under this (my) message. */
  seen: boolean
}

export function MessageBubble({ message, mine, seen }: Props) {
  const buyer = useBuyerSkin()

  if (buyer) {
    // `is_read` on my own message means the other person has read it.
    const read = mine && message.is_read
    return (
      <div className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'max-w-[85%] px-4 py-2.5 shadow-card sm:max-w-[70%]',
            mine
              ? 'rounded-3xl rounded-br-lg bg-forest text-ivory'
              : 'rounded-3xl rounded-bl-lg bg-paper text-charcoal ring-1 ring-line',
          )}
        >
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
            {message.message}
          </p>
        </div>
        <p className="mt-1 flex items-center gap-1.5 px-1 text-[11px] text-ink-muted">
          <time dateTime={message.created_at} title={formatDateTime(message.created_at)}>
            {formatTime(message.created_at)}
          </time>
          {mine && (
            <span
              className={cn('inline-flex items-center gap-0.5', read && 'text-forest')}
              title={read ? 'Read by the seller' : 'Sent'}
            >
              {read ? (
                <CheckCheck aria-hidden className="size-3.5" />
              ) : (
                <Check aria-hidden className="size-3.5" />
              )}
              {seen ? 'Seen' : <span className="sr-only">{read ? 'Read' : 'Sent'}</span>}
            </span>
          )}
        </p>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[75%]',
          mine ? 'rounded-br-md bg-forest text-ivory' : 'rounded-bl-md bg-sage text-forest',
        )}
      >
        <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-[15px] leading-relaxed">
          {message.message}
        </p>
      </div>
      <p className="mt-1 flex items-center gap-2 font-mono text-[11px] text-ink-muted">
        <time dateTime={message.created_at} title={formatDateTime(message.created_at)}>
          {formatTime(message.created_at)}
        </time>
        {mine && seen && <span>Seen</span>}
      </p>
    </div>
  )
}
