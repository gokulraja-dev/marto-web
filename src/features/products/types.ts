// Mirrors the backend OpenAPI schemas DiscoveryProductResponse / DiscoveryProductListResponse.
export interface Product {
  id: number
  name: string
  slug: string
  description: string | null
  price: number | null
  unit: string | null
  minimum_order_quantity: number
  available_stock: number | null
  seller_id: number
  seller_name: string
  category_id: number
  category_name: string
  domain_id: number
  domain_name: string
  primary_image: string | null
}

// Mirrors DiscoveryProductImageResponse / DiscoveryProductDetailResponse (GET /discovery/products/{id}).
export interface ProductImage {
  id: number
  image_url: string
  caption: string | null
  display_order: number
  is_primary: boolean
}

export interface ProductDetail extends Product {
  images?: ProductImage[]
}

/** What a card needs. Seller storefront products (a different schema) provide only the core. */
export type ProductSummary = Pick<
  Product,
  'id' | 'name' | 'price' | 'unit' | 'minimum_order_quantity' | 'primary_image'
> &
  Partial<
    Pick<Product, 'category_id' | 'category_name' | 'seller_id' | 'seller_name' | 'available_stock'>
  >

export interface ProductList {
  items: Product[]
  total: number
  page: number
  limit: number
  total_pages: number
}

export interface ProductFilters {
  search?: string
  domainId?: number
  categoryId?: number
  sellerId?: number
  minPrice?: number
  maxPrice?: number
  page?: number
  limit?: number
}
