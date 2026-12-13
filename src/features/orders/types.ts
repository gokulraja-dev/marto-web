import type { Order } from '@/types/order'

export type { Order, OrderItem, OrderStatus } from '@/types/order'

// Mirrors the paginated GET /orders/buyer response.
export interface OrdersPage {
  items: Order[]
  total: number
  page: number
  limit: number
  total_pages: number
}

/** PATCH …/cancel and …/confirm-receipt both answer `{ message }`. */
export interface OrderActionResponse {
  message: string
}
