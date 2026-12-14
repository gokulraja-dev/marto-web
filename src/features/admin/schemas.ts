import { z } from 'zod'
import type { AdminDomain, DomainUpdatePayload } from './types'

// Mirrors backend `DomainCreate` / `DomainUpdate` (name 2–150, free-text description).
export const domainSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Domain name must be at least 2 characters')
    .max(150, 'Domain name must be at most 150 characters'),
  description: z.string().trim(),
})
export type DomainValues = z.infer<typeof domainSchema>

export const newDomainDefaults: DomainValues = { name: '', description: '' }

export function toDomainValues(d: AdminDomain): DomainValues {
  return { name: d.name, description: d.description ?? '' }
}

/** Only changed fields; empty object = nothing to save. */
export function toUpdatePayload(v: DomainValues, d: AdminDomain): DomainUpdatePayload {
  const out: DomainUpdatePayload = {}
  if (v.name !== d.name) out.name = v.name
  if ((v.description || null) !== (d.description || null)) out.description = v.description || null
  return out
}
