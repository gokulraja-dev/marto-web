/** `GET /discovery/domains` item (`DiscoveryDomainResponse`). Domains are global; sellers only read them. */
export interface Domain {
  id: number
  name: string
  slug: string
  description: string | null
  primary_image: string | null
}

/** Mirrors the backend `CategoryResponse`. It has a `domain_id` only (no domain name or timestamps). */
export interface Category {
  id: number
  seller_id: number
  domain_id: number
  name: string
  slug: string
  description: string | null
  is_active: boolean
}

/** Body for `POST /categories` (`CategoryCreate`). */
export interface CategoryCreatePayload {
  domain_id: number
  name: string
  description: string | null
}

/** Body for `PATCH /categories/{id}` (`CategoryUpdate`): only changed fields. `domain_id` is not updatable. */
export interface CategoryUpdatePayload {
  name?: string
  description?: string | null
  is_active?: boolean
}
