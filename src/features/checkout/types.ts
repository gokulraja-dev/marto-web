// Mirrors POST /orders/checkout (OrderCheckoutCreate / OrderCheckoutResponse). The order shapes
// are shared with the orders feature and live in `@/types/order`.
import type { Order } from '@/types/order'

export type { Order, OrderItem, OrderStatus } from '@/types/order'

export interface CheckoutRequest {
  address_id: number
  notes: string | null
}

export interface CheckoutResponse {
  message: string
  orders: Order[]
}

/**
 * Router state passed to the confirmation page. The response has seller ids only, so the
 * names the buyer saw in the cart are captured at submit time (never guessed afterwards).
 */
export interface ConfirmationState {
  orders: Order[]
  sellerNames: Record<number, string>
}
