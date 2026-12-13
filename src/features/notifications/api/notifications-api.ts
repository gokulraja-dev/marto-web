import { apiClient } from '@/lib/api-client'
import type { NotificationList, NotificationMessage } from '../types'

export const NOTIFICATIONS_PAGE_SIZE = 20

/** GET /notifications?skip&limit — newest first; limit 1–100. */
export async function fetchNotifications(skip: number, limit = NOTIFICATIONS_PAGE_SIZE) {
  return (await apiClient.get<NotificationList>('/notifications', { params: { skip, limit } })).data
}

/** PATCH /notifications/{id}/read — no body. 404 when missing, not yours, or already read. */
export async function markNotificationRead(id: number) {
  return (await apiClient.patch<NotificationMessage>(`/notifications/${id}/read`)).data
}

/** PATCH /notifications/read-all — no body. */
export async function markAllNotificationsRead() {
  return (await apiClient.patch<NotificationMessage>('/notifications/read-all')).data
}
