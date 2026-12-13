import axios from 'axios'

export function isNotFound(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404
}

/** A readable message from a FastAPI error: string `detail`, first 422 message, or a fallback. */
export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
) {
  if (!axios.isAxiosError(error)) return fallback
  if (!error.response) return 'Can’t reach the server. Check your connection and try again.'
  const detail: unknown = error.response.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && typeof detail[0]?.msg === 'string') return detail[0].msg
  return fallback
}

export function getErrorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

/** FastAPI 422 array detail → `{ field: message }` for body fields (first message per field). */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError(error) || error.response?.status !== 422) return {}
  const detail: unknown = error.response.data?.detail
  if (!Array.isArray(detail)) return {}
  const out: Record<string, string> = {}
  for (const item of detail) {
    const loc: unknown = item?.loc
    if (
      Array.isArray(loc) &&
      loc[0] === 'body' &&
      typeof loc[1] === 'string' &&
      typeof item.msg === 'string'
    ) {
      out[loc[1]] ??= item.msg
    }
  }
  return out
}
