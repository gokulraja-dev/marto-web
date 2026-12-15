import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BellOff, CheckCheck, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/date'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'
import { useNotificationActions } from '../api/use-notification-actions'
import { useNotifications } from '../api/use-notifications'
import { NotificationIcon } from '../components/notification-icon'
import { notificationHref } from '../notification-types'
import type { AppNotification } from '../types'

type Filter = 'all' | 'unread'

function actionLabel(n: AppNotification) {
  return n.notification_type === 'NEW_MESSAGE' ? 'Open conversation' : 'View order'
}

/** Notification centre (buyer and seller). Same data and mutations as the header bell. */
export function NotificationsPage() {
  useDocumentTitle('Notifications')
  const query = useNotifications()
  const role = useAuthStore((st) => (st.user?.role === 'SELLER' ? 'SELLER' : 'BUYER'))
  const seller = role === 'SELLER'
  const actions = useNotificationActions(role)
  const [filter, setFilter] = useState<Filter>('all')

  // Sellers see this inside the seller workspace, which already provides the page frame.
  const Wrapper = seller ? 'div' : Container
  const pages = query.data?.pages
  const all: AppNotification[] = pages?.flatMap((p) => p.notifications) ?? []
  const unread = query.isSuccess ? pages![0].unread_count : undefined
  const total = query.isSuccess ? pages![0].total : undefined
  const items = filter === 'unread' ? all.filter((n) => !n.is_read) : all

  const tabs: { key: Filter; label: string; count?: number }[] = [
    { key: 'all', label: 'All', count: total },
    { key: 'unread', label: 'Unread', count: unread },
  ]

  return (
    <Wrapper className={seller ? undefined : 'py-10 sm:py-14'}>
      {!seller && (
        <Link
          to="/account"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-forest"
        >
          <ArrowLeft aria-hidden className="size-4" /> Account
        </Link>
      )}

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            {seller ? 'Seller studio' : 'Your account'}
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">Notifications</h1>
          <p className="mt-3 max-w-xl text-ink-muted">
            {seller
              ? 'New orders, order updates and messages from buyers.'
              : 'Updates on your orders and new messages from sellers.'}
            {unread !== undefined && unread > 0 && (
              <span className="font-medium text-forest"> {unread} unread.</span>
            )}
          </p>
        </div>
        <Button
          variant="outline"
          disabled={!unread || actions.markingAll}
          onClick={() => void actions.readAll()}
        >
          {actions.markingAll ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : (
            <CheckCheck aria-hidden className="size-4" />
          )}
          Mark all as read
        </Button>
      </div>

      <div role="tablist" aria-label="Filter notifications" className="mt-8 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={filter === t.key}
            onClick={() => setFilter(t.key)}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
              filter === t.key
                ? 'border-forest bg-forest text-ivory'
                : 'border-line bg-white text-forest hover:border-forest/40 hover:bg-sage/50',
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cn(
                  'rounded-full px-1.5 font-mono text-xs',
                  filter === t.key ? 'bg-ivory/15 text-lime' : 'bg-sage text-forest',
                )}
              >
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div role="status" aria-live="polite" className="empty:hidden">
        {actions.notice && (
          <p className="surface-muted mt-5 px-4 py-3 text-sm text-forest">{actions.notice}</p>
        )}
      </div>
      {actions.error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {actions.error}
        </p>
      )}

      <div className="mt-6">
        {query.isPending ? (
          <div aria-hidden className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-sage" />
            ))}
          </div>
        ) : query.isError ? (
          <EmptyState title="Couldn’t load notifications" alert>
            {getErrorMessage(query.error)}{' '}
            <button
              onClick={() => void query.refetch()}
              className="font-medium text-forest underline"
            >
              Try again
            </button>
          </EmptyState>
        ) : all.length === 0 ? (
          <EmptyState title="No notifications yet">
            When a seller accepts, rejects or ships an order, or sends you a message, it will show
            up here.
            <div>
              <Link to="/account/orders" className={`${buttonStyles({ variant: 'accent' })} mt-4`}>
                View my orders
              </Link>
            </div>
          </EmptyState>
        ) : items.length === 0 ? (
          <EmptyState title="You’re all caught up">
            <span className="inline-flex items-center gap-2">
              <BellOff aria-hidden className="size-4" /> No unread notifications.
            </span>
          </EmptyState>
        ) : (
          <>
            <ul className="space-y-3">
              {items.map((n) => {
                const href = notificationHref(n, role)
                const working = actions.markingId === n.id
                return (
                  <li
                    key={n.id}
                    className={cn(
                      'surface flex flex-wrap items-start gap-4 p-4 sm:flex-nowrap sm:p-5',
                      !n.is_read && 'border-forest/25 bg-lime/10',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'grid size-11 shrink-0 place-items-center rounded-xl',
                        n.is_read ? 'bg-sage text-forest/60' : 'bg-forest text-lime',
                      )}
                    >
                      {working ? (
                        <Loader2 className="size-5 animate-spin" />
                      ) : (
                        <NotificationIcon type={n.notification_type} className="size-5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2
                          className={cn(
                            '[overflow-wrap:anywhere] text-base text-forest',
                            n.is_read ? 'font-medium' : 'font-semibold',
                          )}
                        >
                          {n.title}
                        </h2>
                        {!n.is_read && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-2 py-0.5 text-[11px] font-medium text-forest">
                            <span aria-hidden className="size-1.5 rounded-full bg-forest" />
                            Unread
                          </span>
                        )}
                      </div>
                      <p className="mt-1 [overflow-wrap:anywhere] text-sm text-ink-muted">
                        {n.message}
                      </p>
                      <p className="mt-1.5 text-xs text-ink-muted">
                        {formatDateTime(n.created_at)}
                      </p>
                    </div>
                    <div className="flex w-full shrink-0 flex-wrap gap-2 sm:w-auto sm:flex-col sm:items-end">
                      {href && (
                        <Button
                          variant={n.is_read ? 'outline' : 'primary'}
                          size="sm"
                          disabled={actions.pending}
                          onClick={() => void actions.select(n)}
                        >
                          {actionLabel(n)} <ArrowRight aria-hidden className="size-4" />
                        </Button>
                      )}
                      {!n.is_read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={actions.pending}
                          onClick={() => void actions.markRead(n)}
                        >
                          Mark as read
                        </Button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="mt-6 text-center">
              {query.hasNextPage ? (
                <Button
                  variant="outline"
                  disabled={query.isFetchingNextPage}
                  onClick={() => void query.fetchNextPage()}
                >
                  {query.isFetchingNextPage && (
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                  )}
                  Show older ({all.length} of {total})
                </Button>
              ) : (
                <p className="text-sm text-ink-muted">
                  Showing all {total} {total === 1 ? 'notification' : 'notifications'}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </Wrapper>
  )
}
