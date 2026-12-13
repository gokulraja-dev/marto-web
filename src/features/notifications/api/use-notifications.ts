import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import type { NotificationMessage } from '../types'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications-api'

export const NOTIFICATIONS_KEY = ['notifications'] as const

/**
 * The signed-in user's notifications, paged with the backend's `skip`/`limit`. The first page
 * also carries `unread_count` and `total` for ALL notifications, so the unread badge is exact
 * without downloading everything and needs no separate request. There is no polling; it
 * refreshes on window focus, on mount once stale (30 s), and after every mark-as-read.
 */
export function useNotifications() {
  const signedIn = useAuthStore((s) => s.status === 'authenticated')
  return useInfiniteQuery({
    queryKey: [...NOTIFICATIONS_KEY, 'list'],
    queryFn: ({ pageParam }) => fetchNotifications(pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.notifications.length, 0)
      return last.notifications.length > 0 && loaded < last.total ? loaded : undefined
    },
    enabled: signedIn,
    refetchOnWindowFocus: true,
  })
}

// Nothing is changed optimistically: every outcome (errors too, e.g. a 404 because it was
// already read in another tab) refetches so the list and count mirror the server.
function useNotificationMutation<TVariables>(
  mutationFn: (v: TVariables) => Promise<NotificationMessage>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  })
}

export const useMarkNotificationRead = () => useNotificationMutation(markNotificationRead)
export const useMarkAllNotificationsRead = () =>
  useNotificationMutation(() => markAllNotificationsRead())
