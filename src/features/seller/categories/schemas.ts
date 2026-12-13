import { z } from 'zod'
import type { Category, CategoryCreatePayload, CategoryUpdatePayload } from './types'

/** Same reduction the backend uses to build the slug: keep only ASCII letters and digits. */
export function hasLatinAlphanumeric(name: string) {
  const ascii = Array.from(name.normalize('NFKD'))
    .filter((ch) => ch.charCodeAt(0) < 128)
    .join('')
  return /[a-z0-9]/i.test(ascii)
}

export const categoryNameError = 'Use at least one Latin letter or number in the name'

// Limits mirror the backend `CategoryCreate` / `CategoryUpdate` (name 1–150, description free text).
const name = z
  .string()
  .trim()
  .min(1, 'Category name is required')
  .max(150, 'Category name must be at most 150 characters')
  .refine(hasLatinAlphanumeric, categoryNameError)

const description = z.string().trim()

export const categoryEditSchema = z.object({ name, description })
export type CategoryEditValues = z.infer<typeof categoryEditSchema>

export const categoryCreateSchema = categoryEditSchema.extend({
  // A <select> value: '' until a domain is chosen.
  domain_id: z.string().min(1, 'Choose a domain'),
})
export type CategoryCreateValues = z.infer<typeof categoryCreateSchema>

export const newCategoryDefaults: CategoryCreateValues = {
  domain_id: '',
  name: '',
  description: '',
}

export function toEditValues(c: Category): CategoryEditValues {
  return { name: c.name, description: c.description ?? '' }
}

/** Blank description is sent as null (no description). */
export function toCreatePayload(v: CategoryCreateValues): CategoryCreatePayload {
  return { domain_id: Number(v.domain_id), name: v.name, description: v.description || null }
}

/** Only the fields that differ from the saved category; empty → nothing to save. */
export function toUpdatePayload(v: CategoryEditValues, c: Category): CategoryUpdatePayload {
  const out: CategoryUpdatePayload = {}
  if (v.name !== c.name) out.name = v.name
  if ((v.description || null) !== (c.description || null)) out.description = v.description || null
  return out
}
