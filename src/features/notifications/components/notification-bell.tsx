import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { useAuthStore } from '@/stores/auth-store'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '../api/use-notifications'
import { notificationHref } from '../notification-types'
import type { AppNotification } from '../types'
import { NotificationItem } from './notification-item'

/** Compact bell + popover for the signed-in seller or buyer. Reads GET /notifications. */
export function NotificationBell() {
  const role = useAuthStore((s) => s.user?.role)
  const navigate = useNavigate()
  const location = useLocation()
  const query = useNotifications()
  const markOne = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const [markingId, setMarkingId] = useState<number>()
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  // Synchronous guard: rapid clicks can fire before `isPending` re-renders.
  const busy = useRef(false)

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

  async function select(n: AppNotification) {
    if (busy.current) return
    const href = notificationHref(n, role as 'SELLER' | 'BUYER')
    setError(undefined)
    setNotice(undefined)
    if (n.is_read) {
      // Already read: no request, just follow the link.
      if (href) {
        setOpen(false)
        navigate(href)
      }
      return
    }
    busy.current = true
    setMarkingId(n.id)
    try {
      await markOne.mutateAsync(n.id)
    } catch (e) {
      // 404 = missing or already read elsewhere; the refetch shows the truth. Anything else:
      // it was NOT marked read, so say so and don't navigate.
      if (getErrorStatus(e) !== 404) {
        setError(
          `Couldn’t mark this notification as read. ${getErrorMessage(e, 'Please try again.')}`,
        )
        busy.current = false
        setMarkingId(undefined)
        return
      }
    }
    busy.current = false
    setMarkingId(undefined)
    if (href) {
      setOpen(false)
      navigate(href)
    } else {
      // The pressed item just stopped being a button; keep keyboard focus in the panel.
      panel.current?.focus()
    }
  }

  async function readAll() {
    if (busy.current) return
    busy.current = true
    setError(undefined)
    setNotice(undefined)
    try {
      const res = await markAll.mutateAsync()
      setNotice(res.message)
    } catch (e) {
      setError(`Couldn’t mark all as read. ${getErrorMessage(e, 'Please try again.')}`)
    } finally {
      busy.current = false
    }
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
        className="relative grid size-10 place-items-center text-forest hover:bg-sage"
      >
        <Bell aria-hidden className="size-5" />
        {badge && (
          <span
            aria-hidden
            className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center bg-forest px-1 font-mono text-[10px] leading-4 text-lime"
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
          className="fixed inset-x-3 top-[4.5rem] z-50 border border-line bg-ivory shadow-lg outline-none sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[26rem]"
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
                disabled={markAll.isPending}
                onClick={() => void readAll()}
              >
                {markAll.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
                Mark all as read
              </Button>
            )}
          </div>

          <div role="status" aria-live="polite" className="empty:hidden">
            {notice && (
              <p className="border-b border-line bg-sage/40 px-4 py-2 text-sm text-forest">
                {notice}
              </p>
            )}
          </div>
          {error && (
            <p role="alert" className="border-b border-danger px-4 py-2 text-sm text-danger">
              {error}
            </p>
          )}

          <div className="max-h-[min(28rem,70dvh)] overflow-y-auto">
            {query.isPending ? (
              <div aria-hidden className="space-y-px p-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-14 animate-pulse bg-sage" />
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
                      pending={markingId === n.id}
                      disabled={markingId !== undefined || markAll.isPending}
                      onSelect={() => void select(n)}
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
        </div>
      )}
    </div>
  )
}
