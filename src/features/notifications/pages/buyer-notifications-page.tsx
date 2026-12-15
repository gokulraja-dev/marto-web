import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BellRing, Check, CheckCheck, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { dayKey, formatDate, formatTime } from '@/lib/date'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useNotificationActions } from '../api/use-notification-actions'
import { useNotifications } from '../api/use-notifications'
import { NotificationIcon } from '../components/notification-icon'
import { notificationHref } from '../notification-types'
import type { AppNotification } from '../types'

type Filter = 'all' | 'unread'

// Colour per type the backend actually sends to buyers; anything else stays neutral.
const TONE: Record<string, string> = {
  ORDER_ACCEPTED: 'bg-info-soft text-info',
  ORDER_REJECTED: 'bg-danger-soft text-danger',
  ORDER_DISPATCHED: 'bg-forest text-lime',
  ORDER_DELIVERED: 'bg-lime-200 text-forest',
  ORDER_COMPLETED: 'bg-success-soft text-success',
  ORDER_CANCELLED: 'bg-mist text-ink-muted',
  NEW_MESSAGE: 'bg-sage text-forest',
}

function dayLabel(key: string, sample: string) {
  const today = dayKey(new Date().toISOString())
  const y = new Date()
  y.setDate(y.getDate() - 1)
  if (key === today) return 'Today'
  if (key === dayKey(y.toISOString())) return 'Yesterday'
  return formatDate(sample)
}

function groupByDay(items: AppNotification[]) {
  const groups: { key: string; label: string; items: AppNotification[] }[] = []
  for (const n of items) {
    const key = dayKey(n.created_at)
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.items.push(n)
    else groups.push({ key, label: dayLabel(key, n.created_at), items: [n] })
  }
  return groups
}

/** Buyer notification centre. Same data and mutations as the header bell. */
export function BuyerNotificationsPage() {
  useDocumentTitle('Notifications')
  const query = useNotifications()
  const actions = useNotificationActions('BUYER')
  const [filter, setFilter] = useState<Filter>('all')

  const pages = query.data?.pages
  const all: AppNotification[] = pages?.flatMap((p) => p.notifications) ?? []
  const unread = query.isSuccess ? pages![0].unread_count : undefined
  const total = query.isSuccess ? pages![0].total : undefined
  const items = filter === 'unread' ? all.filter((n) => !n.is_read) : all
  const groups = groupByDay(items)

  const tabs: { key: Filter; label: string; count?: number }[] = [
    { key: 'all', label: 'All', count: total },
    { key: 'unread', label: 'Unread', count: unread },
  ]

  return (
    <Container className="py-10 sm:py-14">
      <Link
        to="/account"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Account
      </Link>

      <div className="mx-auto max-w-4xl">
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="mt-2 text-display font-semibold text-forest">Notifications</h1>
            <p className="mt-2 max-w-xl text-ink-muted">
              {unread !== undefined && unread > 0 ? (
                <>
                  <span className="font-semibold text-forest">{unread} unread</span> · order updates
                  and new messages from sellers.
                </>
              ) : (
                'Updates on your orders and new messages from sellers.'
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

        <div
          role="tablist"
          aria-label="Filter notifications"
          className="mt-8 inline-flex gap-1 rounded-full bg-mist p-1 ring-1 ring-line"
        >
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={filter === t.key}
              onClick={() => setFilter(t.key)}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors',
                filter === t.key
                  ? 'bg-forest text-ivory shadow-card'
                  : 'text-forest hover:bg-paper',
              )}
            >
              {t.label}
              {t.count !== undefined && (
                <span
                  className={cn(
                    'grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs tabular-nums',
                    filter === t.key ? 'bg-lime text-forest' : 'bg-paper text-forest',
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
            <p className="mt-5 flex items-center gap-2 rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success">
              <Check aria-hidden className="size-4" /> {actions.notice}
            </p>
          )}
        </div>
        {actions.error && (
          <p
            role="alert"
            className="mt-5 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger ring-1 ring-danger/20"
          >
            {actions.error}
          </p>
        )}

        <div className="mt-6">
          {query.isPending ? (
            <div aria-hidden className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 rounded-3xl" />
              ))}
            </div>
          ) : query.isError ? (
            <ErrorState
              title="Couldn’t load notifications"
              onRetry={() => void query.refetch()}
              retrying={query.isFetching}
            >
              {getErrorMessage(query.error)}
            </ErrorState>
          ) : all.length === 0 ? (
            <EmptyState
              illustration="bell"
              title="No notifications yet"
              action={
                <Link to="/account/orders" className={buttonStyles({ variant: 'primary' })}>
                  View my orders
                </Link>
              }
            >
              When a seller accepts, rejects or ships an order, or sends you a message, it shows up
              here.
            </EmptyState>
          ) : items.length === 0 ? (
            <EmptyState
              size="compact"
              illustration="bell"
              title="You’re all caught up"
              action={
                <Button variant="outline" onClick={() => setFilter('all')}>
                  Show all notifications
                </Button>
              }
            >
              No unread notifications.
            </EmptyState>
          ) : (
            <>
              <div className="space-y-8">
                {groups.map((g) => (
                  <section key={g.key} aria-labelledby={`day-${g.key}`}>
                    <h2 id={`day-${g.key}`} className="eyebrow mb-3">
                      {g.label}
                    </h2>
                    <ul className="overflow-hidden rounded-3xl bg-paper shadow-card ring-1 ring-line">
                      {g.items.map((n) => {
                        const href = notificationHref(n, 'BUYER')
                        const working = actions.markingId === n.id
                        return (
                          <li
                            key={n.id}
                            className={cn(
                              'relative flex flex-wrap items-start gap-4 border-b border-line p-4 last:border-b-0 sm:flex-nowrap sm:p-5',
                              !n.is_read && 'bg-lime-200/25',
                            )}
                          >
                            {!n.is_read && (
                              <span
                                aria-hidden
                                className="absolute top-0 bottom-0 left-0 w-1 bg-forest"
                              />
                            )}
                            <span
                              aria-hidden
                              className={cn(
                                'grid size-11 shrink-0 place-items-center rounded-2xl',
                                TONE[n.notification_type] ?? 'bg-mist text-forest',
                                n.is_read && 'opacity-70',
                              )}
                            >
                              {working ? (
                                <Loader2 className="size-5 animate-spin" />
                              ) : (
                                <NotificationIcon type={n.notification_type} className="size-5" />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                <h3
                                  className={cn(
                                    'text-forest [overflow-wrap:anywhere]',
                                    n.is_read ? 'font-medium' : 'font-semibold',
                                  )}
                                >
                                  {n.title}
                                </h3>
                                {!n.is_read && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-forest px-2 py-0.5 text-[11px] font-medium text-lime">
                                    <BellRing aria-hidden className="size-3" /> Unread
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-sm text-ink-muted [overflow-wrap:anywhere]">
                                {n.message}
                              </p>
                              <p className="mt-1.5 text-xs text-ink-muted">
                                {formatTime(n.created_at)}
                              </p>
                            </div>
                            <div className="flex w-full shrink-0 flex-wrap gap-2 pl-15 sm:w-auto sm:flex-col sm:items-end sm:pl-0">
                              {href && (
                                <Button
                                  variant={n.is_read ? 'outline' : 'primary'}
                                  size="sm"
                                  disabled={actions.pending}
                                  onClick={() => void actions.select(n)}
                                >
                                  {n.notification_type === 'NEW_MESSAGE'
                                    ? 'Open conversation'
                                    : 'View order'}{' '}
                                  <ArrowRight aria-hidden className="size-4" />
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
                  </section>
                ))}
              </div>
              <div className="mt-8 text-center">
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
      </div>
    </Container>
  )
}
