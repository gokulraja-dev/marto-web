import { cn } from '@/lib/cn'
import type { OrderStatus } from '../types'

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  REQUESTED: { label: 'Requested', className: 'bg-lime text-forest' },
  ACCEPTED: { label: 'Accepted', className: 'bg-forest text-ivory' },
  DISPATCHED: { label: 'Dispatched', className: 'bg-forest text-ivory' },
  DELIVERED: { label: 'Delivered', className: 'bg-sage text-forest ring-1 ring-forest' },
  COMPLETED: { label: 'Completed', className: 'bg-sage text-forest' },
  REJECTED: { label: 'Rejected', className: 'text-danger ring-1 ring-danger' },
  CANCELLED: { label: 'Cancelled', className: 'text-ink-muted ring-1 ring-line' },
}

/** The status is always spelled out; colour only reinforces it. */
export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus
  className?: string
}) {
  const known = STATUS[status] as (typeof STATUS)[OrderStatus] | undefined
  return (
    <span
      className={cn(
        'inline-block whitespace-nowrap px-2.5 py-1 font-mono text-xs uppercase tracking-widest',
        known?.className ?? 'text-ink-muted ring-1 ring-line',
        className,
      )}
    >
      {known?.label ?? status}
    </span>
  )
}
