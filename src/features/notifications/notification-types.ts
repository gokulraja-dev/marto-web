import type { AppNotification } from './types'

/**
 * Every `notification_type` the backend creates today (orders/service.py, conversations/service.py).
 * A seller receives NEW_ORDER, NEW_MESSAGE, ORDER_CANCELLED and ORDER_COMPLETED; the buyer
 * receives ORDER_ACCEPTED/REJECTED/DISPATCHED/DELIVERED and NEW_MESSAGE.
 * For all of them `reference_id` is the ORDER id.
 */
const TYPES: Record<string, { kind: 'order' | 'message' }> = {
  NEW_ORDER: { kind: 'order' },
  NEW_MESSAGE: { kind: 'message' },
  ORDER_ACCEPTED: { kind: 'order' },
  ORDER_REJECTED: { kind: 'order' },
  ORDER_CANCELLED: { kind: 'order' },
  ORDER_DISPATCHED: { kind: 'order' },
  ORDER_DELIVERED: { kind: 'order' },
  ORDER_COMPLETED: { kind: 'order' },
}

export const KNOWN_TYPES = Object.keys(TYPES)

/**
 * Where the notification leads, from `notification_type` + `reference_id` only (never from the
 * text). `null` means not actionable: unknown type or a missing/invalid reference.
 * Messages go to the shared conversation route for both roles; order pages differ by role.
 */
export function notificationHref(n: AppNotification, role: 'SELLER' | 'BUYER') {
  const type = TYPES[n.notification_type]
  const id = n.reference_id
  if (!type || id === null || !Number.isInteger(id) || id < 1) return null
  if (type.kind === 'message') return `/account/messages/${id}`
  return role === 'SELLER' ? `/seller/orders/${id}` : `/account/orders/${id}`
}
