export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '/api'

/** The API returns image paths like `/media/...`; make them loadable from the browser. */
export function mediaUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined
  return /^https?:\/\//.test(path) ? path : `${API_BASE_URL}${path}`
}
