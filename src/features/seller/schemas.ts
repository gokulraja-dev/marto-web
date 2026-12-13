import { z } from 'zod'
import type { SellerProfile, SellerProfilePayload, SellerProfileUpdate } from './types'

// Limits mirror the backend `SellerCreate` schema; nothing is stricter than the API.
const optional = (label: string, max?: number) =>
  max ? z.string().trim().max(max, `${label} must be at most ${max} characters`) : z.string().trim()

export const sellerProfileSchema = z.object({
  business_name: z
    .string()
    .trim()
    .min(1, 'Business name is required')
    .min(2, 'Business name must be at least 2 characters')
    .max(150, 'Business name must be at most 150 characters'),
  description: optional('Description'),
  phone: optional('Phone', 20),
  email: z
    .string()
    .trim()
    .refine((v) => v === '' || z.email().safeParse(v).success, 'Enter a valid email address'),
  address: optional('Address'),
  city: optional('City', 100),
  state: optional('State', 100),
  country: optional('Country', 100),
  postal_code: optional('Postal code', 20),
})

export type SellerProfileFormValues = z.infer<typeof sellerProfileSchema>

export const newSellerProfileDefaults: SellerProfileFormValues = {
  business_name: '',
  description: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  country: '',
  postal_code: '',
}

/** Parsed (already trimmed) values → API body; blank optionals become null. */
export function toPayload(v: SellerProfileFormValues): SellerProfilePayload {
  return {
    business_name: v.business_name,
    description: v.description || null,
    phone: v.phone || null,
    email: v.email || null,
    address: v.address || null,
    city: v.city || null,
    state: v.state || null,
    country: v.country || null,
    postal_code: v.postal_code || null,
  }
}

export function toFormValues(p: SellerProfile): SellerProfileFormValues {
  return {
    business_name: p.business_name,
    description: p.description ?? '',
    phone: p.phone ?? '',
    email: p.email ?? '',
    address: p.address ?? '',
    city: p.city ?? '',
    state: p.state ?? '',
    country: p.country ?? '',
    postal_code: p.postal_code ?? '',
  }
}

/**
 * Only the fields that differ from the saved profile. The backend uses `exclude_unset`, so an
 * omitted field is untouched and an explicit `null` clears it. Sending an unchanged business
 * name would needlessly regenerate the store slug. Empty result → nothing to save (the backend
 * answers an empty PATCH with 400).
 */
export function toUpdatePayload(v: SellerProfileFormValues, p: SellerProfile): SellerProfileUpdate {
  const next = toPayload(v)
  const out: SellerProfileUpdate = {}
  for (const key of Object.keys(next) as (keyof SellerProfilePayload)[]) {
    const before = p[key] || null
    if (next[key] !== before) Object.assign(out, { [key]: next[key] })
  }
  return out
}
