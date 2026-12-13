import { z } from 'zod'

export const NOTES_MAX = 1000

/** Characters as the backend counts them (code points), so emoji count once. */
export const charCount = (value: string) => [...value].length

export const checkoutFormSchema = z.object({
  notes: z
    .string()
    .trim()
    .refine((v) => charCount(v) <= NOTES_MAX, `Notes must be at most ${NOTES_MAX} characters`),
})

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>

/** Parsed (trimmed) notes → API value; blank becomes null. */
export const toNotes = (notes: string) => notes || null
