import { Badge, type BadgeTone } from '@/components/ui/badge'
import type { OrderStatus } from '../types'

const STATUS: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  REQUESTED: { label: 'Requested', tone: 'warning' },
  ACCEPTED: { label: 'Accepted', tone: 'info' },
  DISPATCHED: { label: 'Dispatched', tone: 'forest' },
  DELIVERED: { label: 'Delivered', tone: 'lime' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral' },
}

/** The status is always spelled out; colour only reinforces it. */
export function OrderStatusBadge({
  status,
  className,
  size,
}: {
  status: OrderStatus
  className?: string
  size?: 'sm' | 'md'
}) {
  const known = STATUS[status] as (typeof STATUS)[OrderStatus] | undefined
  return (
    <Badge tone={known?.tone ?? 'outline'} dot size={size} className={className}>
      {known?.label ?? status}
    </Badge>
  )
}
