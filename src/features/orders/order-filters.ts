import type { OrderStatus } from './types'

export type StatusFilter = 'ALL' | OrderStatus

export const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'REQUESTED', label: 'Requested' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'DISPATCHED', label: 'Dispatched' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

/** `?status=` must be one of the known statuses; anything else means All. */
export function readStatus(value: string | null): StatusFilter {
  return FILTERS.some((f) => f.value === value) && value !== 'ALL' ? (value as StatusFilter) : 'ALL'
}
