import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useNotificationActions } from '../api/use-notification-actions'
import { useNotifications } from '../api/use-notifications'
import { notificationHref } from '../notification-types'
import type { AppNotification } from '../types'
import { NotificationItem } from './notification-item'

/** Compact bell + popover for the signed-in seller or buyer. Reads GET /notifications. */
export function NotificationBell() {
  const role = useAuthStore((s) => s.user?.role)
  const location = useLocation()
  const query = useNotifications()
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const actions = useNotificationActions(role === 'SELLER' ? 'SELLER' : 'BUYER', () =>
    setOpen(false),
  )

  // Close on navigation.
  const path = location.pathname
  const [lastPath, setLastPath] = useState(path)
  if (path !== lastPath) {
    setLastPath(path)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    const onPointer = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [open])

  if (role !== 'SELLER' && role !== 'BUYER') return null

  const pages = query.data?.pages
  const items: AppNotification[] = pages?.flatMap((p) => p.notifications) ?? []
  // Counts are server totals (from the first page), shown only once that data loaded.
  const unread = query.isSuccess ? pages![0].unread_count : undefined
  const total = query.isSuccess ? pages![0].total : undefined
  const badge = unread && unread > 0 ? (unread > 99 ? '99+' : String(unread)) : null

  function close(returnFocus = true) {
    setOpen(false)
    if (returnFocus) button.current?.focus()
  }

  const label = badge ? `Notifications, ${unread} unread` : 'Notifications'

  return (
    <div
      ref={wrapper}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation()
          close()
        }
      }}
      onBlur={(e) => {
        // Tabbing out of the popover closes it (without stealing focus back).
        if (open && !wrapper.current?.contains(e.relatedTarget as Node | null) && e.relatedTarget)
          setOpen(false)
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="notifications-panel"
        onClick={() => setOpen((o) => !o)}
        className="relative grid size-10 place-items-center rounded-full text-forest transition-colors hover:bg-sage"
      >
        <Bell aria-hidden className="size-5" />
        {badge && (
          <span
            aria-hidden
            className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-ivory"
          >
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panel}
          id="notifications-panel"
          role="dialog"
          aria-label="Notifications"
          tabIndex={-1}
          className="fixed inset-x-3 top-[4.5rem] z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-pop outline-none sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[26rem]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 className="text-base font-semibold text-forest">
              Notifications
              {unread !== undefined && unread > 0 && (
                <span className="ml-2 font-mono text-xs font-normal text-ink-muted">
                  {unread} unread
                </span>
              )}
            </h2>
            {unread !== undefined && unread > 0 && (
              <Button
                variant="outline"
                size="sm"
                disabled={actions.markingAll}
                onClick={() => void actions.readAll()}
              >
                {actions.markingAll && <Loader2 aria-hidden className="size-4 animate-spin" />}
                Mark all as read
              </Button>
            )}
          </div>

          <div role="status" aria-live="polite" className="empty:hidden">
            {actions.notice && (
              <p className="border-b border-line bg-sage/40 px-4 py-2 text-sm text-forest">
                {actions.notice}
              </p>
            )}
          </div>
          {actions.error && (
            <p
              role="alert"
              className="border-b border-danger/30 bg-danger/5 px-4 py-2 text-sm text-danger"
            >
              {actions.error}
            </p>
          )}

          <div className="max-h-[min(28rem,70dvh)] overflow-y-auto">
            {query.isPending ? (
              <div aria-hidden className="space-y-px p-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-14 animate-pulse rounded-lg bg-sage" />
                ))}
              </div>
            ) : query.isError ? (
              <div role="alert" className="px-4 py-6 text-center text-sm text-danger">
                Couldn’t load notifications. {getErrorMessage(query.error)}{' '}
                <button onClick={() => void query.refetch()} className="font-medium underline">
                  Try again
                </button>
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-ink-muted">
                You’re all caught up. New orders and messages will appear here.
              </p>
            ) : (
              <>
                <ul>
                  {items.map((n) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      href={notificationHref(n, role)}
                      pending={actions.markingId === n.id}
                      disabled={actions.pending}
                      onSelect={() => void actions.select(n)}
                    />
                  ))}
                </ul>
                <div className="border-t border-line px-4 py-3 text-center">
                  {query.hasNextPage ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={query.isFetchingNextPage}
                      onClick={() => void query.fetchNextPage()}
                    >
                      {query.isFetchingNextPage && (
                        <Loader2 aria-hidden className="size-4 animate-spin" />
                      )}
                      Show older ({items.length} of {total})
                    </Button>
                  ) : (
                    <p className="text-xs text-ink-muted">
                      Showing all {total} {total === 1 ? 'notification' : 'notifications'}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
          {(role === 'BUYER' || role === 'SELLER') && (
            <Link
              to={role === 'SELLER' ? '/seller/notifications' : '/account/notifications'}
              className="block border-t border-line bg-sage/40 px-4 py-3 text-center text-sm font-medium text-forest hover:bg-sage"
            >
              View all notifications
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
