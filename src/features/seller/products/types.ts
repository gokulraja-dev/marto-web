/** Mirrors the backend `ProductResponse`. No category name, timestamps or images are included. */
export interface Product {
  id: number
  seller_id: number
  category_id: number
  name: string
  slug: string
  description: string | null
  /** `null` means "Price on request". */
  price: number | null
  unit: string
  minimum_order_quantity: number
  /** Physical stock. `null` means inventory is not tracked (no stock limit). */
  available_stock: number | null
  /** Stock committed to accepted orders. Always a number; 0 for untracked products. */
  reserved_stock: number
  is_active: boolean
}

/** Mirrors `ProductImageResponse`. */
export interface ProductImage {
  id: number
  product_id: number
  image_url: string
  caption: string | null
  display_order: number
  is_primary: boolean
}

/** Body for `POST /products` (`ProductCreate`). */
export interface ProductCreatePayload {
  category_id: number
  name: string
  description: string | null
  price: number | null
  unit: string
  minimum_order_quantity: number
  available_stock: number | null
}

/**
 * Body for `PATCH /products/{id}` (`ProductUpdate`): only changed fields. `available_stock` is
 * deliberately absent (the backend ignores it); stock changes use `stock_adjustment`.
 */
export interface ProductUpdatePayload {
  category_id?: number
  name?: string
  description?: string | null
  price?: number | null
  unit?: string
  minimum_order_quantity?: number
  stock_adjustment?: number
  is_active?: boolean
}
