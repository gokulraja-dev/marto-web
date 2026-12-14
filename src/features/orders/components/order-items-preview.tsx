import { formatQuantity } from '@/lib/format'
import type { OrderItem } from '../types'
import { OrderThumb } from './order-thumb'

interface Props {
  items: OrderItem[]
  /** Lines shown before collapsing the rest into "+N more". */
  max?: number
}

/** Compact product lines (photo where the product is still listed) for order cards. */
export function OrderItemsPreview({ items, max = 3 }: Props) {
  const shown = items.slice(0, max)
  const hidden = items.length - shown.length
  return (
    <ul className="space-y-3" aria-label="Items in this order">
      {shown.map((item) => (
        <li key={item.id} className="flex items-center gap-3.5">
          <OrderThumb productId={item.product_id} name={item.product_name} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-medium text-forest">
              {item.product_name}
            </span>
            <span className="mt-0.5 block text-sm text-ink-muted">
              Qty <span className="font-mono">{formatQuantity(item.quantity)}</span> {item.unit}
            </span>
          </span>
        </li>
      ))}
      {hidden > 0 && (
        <li className="pl-[4.625rem] text-sm text-ink-muted">
          +{hidden} more {hidden === 1 ? 'item' : 'items'}
        </li>
      )}
    </ul>
  )
}
