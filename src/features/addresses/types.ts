export type AddressType = 'HOME' | 'OFFICE' | 'OTHER'

export interface Address {
  id: number
  full_name: string
  phone: string
  address_line_1: string
  address_line_2: string | null
  city: string
  state: string
  country: string
  postal_code: string
  landmark: string | null
  address_type: AddressType
  is_default: boolean
  created_at: string
  updated_at: string
}

/** Body for POST and PATCH. `is_default` is deliberately absent: the backend ignores it. */
export interface AddressPayload {
  full_name: string
  phone: string
  address_line_1: string
  address_line_2: string | null
  city: string
  state: string
  country: string
  postal_code: string
  landmark: string | null
  address_type: AddressType
}
