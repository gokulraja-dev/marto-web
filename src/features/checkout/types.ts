// Mirrors POST /orders/checkout (OrderCheckoutCreate / OrderCheckoutResponse / OrderResponse).
// Timestamps: order-level values are timezone-aware, item-level values have no timezone (UTC).
export type OrderStatus =
  'REQUESTED' | 'ACCEPTED' | 'REJECTED' | 'DISPATCHED' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED'

export interface CheckoutRequest {
  address_id: number
  notes: string | null
}

export interface OrderItem {
  id: number
  product_id: number | null
  product_name: string
  unit: string
  quantity: number
  unit_price: number | null
  line_total: number | null
  created_at: string
}

export interface Order {
  id: number
  order_number: string
  buyer_id: number
  seller_id: number
  address_id: number | null
  delivery_full_name: string
  delivery_phone: string
  delivery_address_line_1: string
  delivery_address_line_2: string | null
  delivery_city: string
  delivery_state: string
  delivery_country: string
  delivery_postal_code: string
  delivery_landmark: string | null
  notes: string | null
  status: OrderStatus
  /** Null when any line is priced on request. */
  total_amount: number | null
  items: OrderItem[]
  created_at: string
  updated_at: string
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
