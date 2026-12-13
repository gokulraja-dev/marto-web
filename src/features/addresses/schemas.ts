import { z } from 'zod'
import type { Address, AddressPayload } from './types'

const required = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`)

const optional = (label: string) =>
  z.string().trim().max(255, `${label} must be at most 255 characters`)

export const addressSchema = z.object({
  full_name: required('Full name', 2, 150),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone is required')
    .min(7, 'Phone must be at least 7 characters')
    .max(20, 'Phone must be at most 20 characters')
    .regex(/^\+?[\d\s\-()]+$/, 'Use digits, spaces, hyphens, parentheses and an optional leading +')
    .refine((v) => /\d/.test(v), 'Phone must contain digits'),
  address_line_1: required('Address line 1', 3, 255),
  address_line_2: optional('Address line 2'),
  city: required('City', 2, 100),
  state: required('State', 2, 100),
  country: required('Country', 2, 100),
  postal_code: required('Postal code', 3, 20),
  landmark: optional('Landmark'),
  address_type: z.enum(['HOME', 'OFFICE', 'OTHER']),
})

export type AddressFormValues = z.infer<typeof addressSchema>

export const newAddressDefaults: AddressFormValues = {
  full_name: '',
  phone: '',
  address_line_1: '',
  address_line_2: '',
  city: '',
  state: '',
  country: 'India',
  postal_code: '',
  landmark: '',
  address_type: 'HOME',
}

export function toFormValues(a: Address): AddressFormValues {
  return {
    full_name: a.full_name,
    phone: a.phone,
    address_line_1: a.address_line_1,
    address_line_2: a.address_line_2 ?? '',
    city: a.city,
    state: a.state,
    country: a.country,
    postal_code: a.postal_code,
    landmark: a.landmark ?? '',
    address_type: a.address_type,
  }
}

/** Parsed (already trimmed) values → API body; blank optionals become null. */
export function toPayload(v: AddressFormValues): AddressPayload {
  return { ...v, address_line_2: v.address_line_2 || null, landmark: v.landmark || null }
}
