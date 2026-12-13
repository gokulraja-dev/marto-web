// The API sends UTC timestamps. Order-level values from checkout end in `Z`, but list/detail
// responses (and item timestamps) have no timezone suffix; `new Date()` would read those as
// LOCAL time. Normalise every value to UTC first, then format in the viewer's locale.
const HAS_ZONE = /(?:Z|[+-]\d{2}:?\d{2})$/i

/** Parse a backend timestamp as UTC. Returns null for missing or unparsable values. */
export function parseApiDate(value: string | null | undefined) {
  if (!value) return null
  const iso = value.trim().replace(' ', 'T')
  const date = new Date(HAS_ZONE.test(iso) ? iso : `${iso}Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

const dateOnly = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const timeOnly = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })

export function formatTime(value: string | null | undefined) {
  const date = parseApiDate(value)
  return date ? timeOnly.format(date) : ''
}

/** Local calendar day (`YYYY-MM-DD`) of a backend timestamp, for grouping by day. */
export function dayKey(value: string | null | undefined) {
  const date = parseApiDate(value)
  if (!date) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function formatDate(value: string | null | undefined) {
  const date = parseApiDate(value)
  return date ? dateOnly.format(date) : '—'
}

export function formatDateTime(value: string | null | undefined) {
  const date = parseApiDate(value)
  return date ? dateTime.format(date) : '—'
}
