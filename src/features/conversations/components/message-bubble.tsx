import { cn } from '@/lib/cn'
import { formatDateTime, formatTime } from '@/lib/date'
import type { Message } from '../types'

interface Props {
  message: Message
  mine: boolean
  /** Show "Seen" under this (my) message. */
  seen: boolean
}

export function MessageBubble({ message, mine, seen }: Props) {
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
