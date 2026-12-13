import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/date'
import { NotificationIcon } from './notification-icon'
import type { AppNotification } from '../types'

interface Props {
  notification: AppNotification
  /** Where it leads, or null when it can't safely lead anywhere. */
  href: string | null
  pending: boolean
  disabled: boolean
  onSelect: () => void
}

/**
 * Unread items are always selectable (selecting marks them read, then follows `href` if any).
 * Read items are selectable only when they lead somewhere; otherwise they're plain text.
 * Unread is shown by a dot, bold title and a text label, never by colour alone.
 */
export function NotificationItem({ notification: n, href, pending, disabled, onSelect }: Props) {
  const interactive = !n.is_read || href !== null
  const body = (
    <>
      <span
        aria-hidden
        className={cn(
          'mt-0.5 grid size-8 shrink-0 place-items-center',
          n.is_read ? 'bg-sage/60 text-forest/60' : 'bg-forest text-lime',
        )}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <NotificationIcon type={n.notification_type} className="size-4" />
        )}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="flex items-start justify-between gap-2">
          <span
            className={cn(
              '[overflow-wrap:anywhere] text-sm',
              n.is_read ? 'text-forest' : 'font-semibold text-forest',
            )}
          >
            {n.title}
          </span>
          {!n.is_read && (
            <span className="mt-1 flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-forest">
              <span aria-hidden className="size-2 bg-lime ring-1 ring-forest" />
              Unread
            </span>
          )}
        </span>
        <span className="mt-0.5 block [overflow-wrap:anywhere] text-sm text-ink-muted">
          {n.message}
        </span>
        <span className="mt-1 block font-mono text-[11px] text-ink-muted">
          {formatDateTime(n.created_at)}
        </span>
      </span>
    </>
  )
  const base = 'flex w-full items-start gap-3 px-4 py-3'
  return (
    <li className={cn('border-b border-line last:border-b-0', !n.is_read && 'bg-sage/40')}>
      {interactive ? (
        <button
          type="button"
          disabled={disabled}
          onClick={onSelect}
          aria-label={`${n.is_read ? '' : 'Unread: '}${n.title}. ${n.message}${href ? ' Opens the related page.' : n.is_read ? '' : ' Marks as read.'}`}
          className={cn(base, 'hover:bg-sage/70 disabled:opacity-60')}
        >
          {body}
        </button>
      ) : (
        <div className={base}>{body}</div>
      )}
    </li>
  )
}
