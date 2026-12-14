// Mirrors marto-api `DomainResponse` / `DomainImageResponse` (admin-only /domains endpoints).
export interface AdminDomain {
  id: number
  name: string
  slug: string
  description: string | null
  is_active: boolean
  primary_image: string | null
  created_at: string
  updated_at: string
}

export interface AdminDomainImage {
  id: number
  domain_id: number
  image_url: string
  caption: string | null
  display_order: number
  is_primary: boolean
  created_at: string
}

export interface DomainCreatePayload {
  name: string
  description?: string | null
}

export interface DomainUpdatePayload {
  name?: string
  description?: string | null
  is_active?: boolean
}

/** Public, unauthenticated marketplace totals (what buyers can see), not platform-wide counts. */
export interface PublicMarketplaceCounts {
  products: number
  sellers: number
}
