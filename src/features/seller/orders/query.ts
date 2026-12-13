import type { OrderStatus } from '@/types/order'

/** The list's URL query: `?status=ACCEPTED&page=2` (defaults omitted). */
export function buildQuery(status: OrderStatus | undefined, page: number) {
  const q = new URLSearchParams()
  if (status) q.set('status', status)
  if (page > 1) q.set('page', String(page))
  const s = q.toString()
  return s ? `?${s}` : ''
}
