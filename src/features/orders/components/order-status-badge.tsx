import { cn } from '@/lib/cn'
import type { OrderStatus } from '../types'

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  REQUESTED: { label: 'Requested', className: 'bg-lime/70 text-forest ring-1 ring-lime-600/60' },
  ACCEPTED: { label: 'Accepted', className: 'bg-sage text-forest ring-1 ring-forest/20' },
  DISPATCHED: { label: 'Dispatched', className: 'bg-forest text-ivory' },
  DELIVERED: { label: 'Delivered', className: 'bg-forest text-lime' },
  COMPLETED: { label: 'Completed', className: 'bg-sage text-forest ring-1 ring-forest/30' },
  REJECTED: { label: 'Rejected', className: 'bg-danger/8 text-danger ring-1 ring-danger/30' },
  CANCELLED: { label: 'Cancelled', className: 'bg-white text-ink-muted ring-1 ring-line' },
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
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-widest',
        known?.className ?? 'bg-white text-ink-muted ring-1 ring-line',
        className,
      )}
    >
      {known?.label ?? status}
    </span>
  )
}
