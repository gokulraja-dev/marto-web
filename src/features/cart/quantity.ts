import { z } from 'zod'
import { formatQuantity } from '@/lib/format'

interface Limits {
  min: number
  /** Null means the product has no stock limit. */
  max: number | null
  unit: string
}

/** Client-side mirror of the backend rules. The backend stays authoritative. */
export function quantitySchema({ min, max, unit }: Limits) {
  const suffix = unit ? ` ${unit}` : ''
  let schema = z
    .number({ error: 'Enter a quantity' })
    .gt(0, 'Quantity must be greater than 0')
    .min(min, `Minimum order is ${formatQuantity(min)}${suffix}`)
  if (max !== null) {
    schema = schema.max(max, `Only ${formatQuantity(max)}${suffix} available`)
  }
  return schema
}

/** Step for the +/- buttons: fine-grained for fractional minimums, otherwise whole units. */
export function quantityStep(min: number) {
  return min > 0 && min < 1 ? min : 1
}
