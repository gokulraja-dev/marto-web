import {
  BadgeCheck,
  Ban,
  Bell,
  CheckCircle2,
  MessageSquare,
  PackageCheck,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react'

const ICONS = {
  NEW_ORDER: ShoppingBag,
  NEW_MESSAGE: MessageSquare,
  ORDER_ACCEPTED: CheckCircle2,
  ORDER_REJECTED: XCircle,
  ORDER_CANCELLED: Ban,
  ORDER_DISPATCHED: Truck,
  ORDER_DELIVERED: PackageCheck,
  ORDER_COMPLETED: BadgeCheck,
} as const

/** Unknown types still render (title + message from the backend) with a generic bell. */
export function NotificationIcon({ type, className }: { type: string; className?: string }) {
  const Icon = (ICONS as Record<string, typeof Bell>)[type] ?? Bell
  return <Icon aria-hidden className={className} />
}
