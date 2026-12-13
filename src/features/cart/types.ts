// Mirrors CartResponse / CartItemResponse / CartSellerGroupResponse (GET /cart).
// Timestamps carry no timezone; treat them as UTC. Null prices/totals mean "price on request".
export interface CartItem {
  id: number
  product_id: number
  product_name: string
  /** Relative `/media/...` path, or null. */
  product_image: string | null
  seller_id: number
  seller_name: string
  quantity: number
  minimum_order_quantity: number
  available_stock: number | null
  unit: string
  unit_price: number | null
  line_total: number | null
  created_at: string
  updated_at: string
}

export interface CartSellerGroup {
  seller_id: number
  seller_name: string
  items: CartItem[]
  subtotal: number | null
}

export interface Cart {
  cart_id: number
  items: CartItem[]
  seller_groups: CartSellerGroup[]
  total_items: number
  total_quantity: number
  total_amount: number | null
  updated_at: string | null
}
