import axios from 'axios'

const FORM_FIELDS = ['firstname', 'lastname', 'email', 'password'] as const
export type FormField = (typeof FORM_FIELDS)[number]

export interface ParsedApiError {
  status?: number
  /** Backend `detail` when it is a plain string (401/403/409). */
  detail?: string
  /** Backend 422 errors keyed by the form field they belong to. */
  fieldErrors: Partial<Record<FormField, string>>
}

/** Normalise FastAPI errors: `{detail: string}` or 422 `{detail: [{loc: ['body', field], msg}]}`. */
export function parseApiError(error: unknown): ParsedApiError {
  const result: ParsedApiError = { fieldErrors: {} }
  if (!axios.isAxiosError(error)) return result

  result.status = error.response?.status
  const detail: unknown = error.response?.data?.detail

  if (typeof detail === 'string') {
    result.detail = detail
  } else if (Array.isArray(detail)) {
    for (const item of detail) {
      const field = item?.loc?.[1]
      if (FORM_FIELDS.includes(field) && !result.fieldErrors[field as FormField]) {
        result.fieldErrors[field as FormField] = String(item.msg)
      }
    }
  }
  return result
}
