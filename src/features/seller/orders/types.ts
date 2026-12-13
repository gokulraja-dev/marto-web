import type { OrderStatus } from '@/types/order'

/** Every status the backend accepts for `GET /orders/seller?status=`. */
export const ORDER_STATUSES: OrderStatus[] = [
  'REQUESTED',
  'ACCEPTED',
  'DISPATCHED',
  'DELIVERED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
]

/** PATCH /orders/seller/{id}/<action>: no body, answers `{ message }`. */
export type SellerOrderAction = 'accept' | 'reject' | 'dispatch' | 'delivered'

export interface SellerOrderActionResponse {
  message: string
}
