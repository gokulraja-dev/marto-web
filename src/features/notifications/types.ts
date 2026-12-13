// Mirrors the backend NotificationResponse / NotificationListResponse (notifications module).
export interface AppNotification {
  id: number
  title: string
  message: string
  /** Free-form string on the backend; the values it currently produces are in `KNOWN_TYPES`. */
  notification_type: string
  /** The order id for every type the backend creates today (orders and conversations). */
  reference_id: number | null
  is_read: boolean
  /** UTC; may lack a timezone suffix, so parse with `parseApiDate`. */
  created_at: string
}

/** GET /notifications. `total` and `unread_count` cover ALL of the user's notifications. */
export interface NotificationList {
  notifications: AppNotification[]
  total: number
  unread_count: number
}

/** PATCH …/read and …/read-all answer `{ message }` (the response model drops anything else). */
export interface NotificationMessage {
  message: string
}
