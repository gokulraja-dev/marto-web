import type { OrderStatus } from '@/types/order'

export const LABEL: Record<OrderStatus, string> = {
  REQUESTED: 'Requested',
  ACCEPTED: 'Accepted',
  DISPATCHED: 'Dispatched',
  DELIVERED: 'Delivered',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
}

export const statusLabel = (s: OrderStatus) => LABEL[s]
