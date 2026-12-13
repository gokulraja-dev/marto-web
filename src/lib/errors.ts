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
