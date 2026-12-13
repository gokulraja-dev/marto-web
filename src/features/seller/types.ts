/** Mirrors the backend `SellerResponse` / `SellerImageResponse` (marto-api sellers module). */
export interface SellerImage {
  id: number
  image_url: string
  caption: string | null
  display_order: number
  created_at: string
}

export interface SellerProfile {
  id: number
  user_id: number
  business_name: string
  slug: string
  description: string | null
  logo_url: string | null
  phone: string | null
  email: string | null
  address: string | null
  city: string | null
  state: string | null
  country: string | null
  postal_code: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  images: SellerImage[]
}

/** Body for `POST /sellers/profile` (`SellerCreate`). Blank optionals are sent as `null`. */
export interface SellerProfilePayload {
  business_name: string
  description: string | null
  phone: string | null
  email: string | null
  address: string | null
  city: string | null
  state: string | null
  country: string | null
  postal_code: string | null
}

/** Body for `PATCH /sellers/me` (`SellerUpdate`): only the fields being changed are sent. */
export type SellerProfileUpdate = Partial<SellerProfilePayload>
