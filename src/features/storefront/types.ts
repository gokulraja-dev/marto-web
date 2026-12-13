// Mirrors the backend OpenAPI schemas DiscoveryDomainResponse, DiscoveryCategoryResponse
// and DiscoverySellerResponse.
export interface Domain {
  id: number
  name: string
  slug: string
  description: string | null
  primary_image: string | null
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  domain_id: number
  domain_name: string
  seller_id: number
  seller_name: string
}

export interface Seller {
  id: number
  business_name: string
  slug: string
  description: string | null
  logo_url: string | null
  city: string | null
  state: string | null
  country: string | null
  product_count: number
}

// Mirrors SellerStorefrontResponse (GET /storefront/{seller_slug}). Note: it carries no seller id,
// and its products have an `images` array and no category/seller fields.
export interface StorefrontImage {
  id: number
  image_url: string
  caption: string | null
  display_order: number
}

export interface StorefrontCategory {
  id: number
  name: string
  slug: string
  description: string | null
}

export interface StorefrontProduct {
  id: number
  name: string
  slug: string
  description: string | null
  price: number | null
  unit: string
  minimum_order_quantity: number
  images?: { id: number; image_url: string; display_order: number; is_primary: boolean }[]
}

export interface SellerStorefront {
  business_name: string
  slug: string
  description: string | null
  logo_url: string | null
  city: string | null
  state: string | null
  country: string | null
  images?: StorefrontImage[]
  categories?: StorefrontCategory[]
  products?: StorefrontProduct[]
}
