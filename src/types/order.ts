// Mirrors the backend OrderResponse (checkout, GET /orders/buyer, GET /orders/{id}).
// Timestamps are UTC. Some responses omit the timezone suffix; parse with `parseApiDate`.
export type OrderStatus =
  'REQUESTED' | 'ACCEPTED' | 'REJECTED' | 'DISPATCHED' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED'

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
