import { z } from 'zod'

export const MESSAGE_MAX = 2000

/** Characters as the backend counts them (code points), so emoji count once. */
export const charCount = (value: string) => [...value].length

/**
 * Trimmed before validation and before sending, so what is checked is what the backend gets
 * (it limits the raw text to 2000 and rejects a blank one).
 */
export const messageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Write a message first.')
    .refine(
      (v) => charCount(v) <= MESSAGE_MAX,
      `Messages can be at most ${MESSAGE_MAX} characters.`,
    ),
})

export type MessageValues = z.infer<typeof messageSchema>
