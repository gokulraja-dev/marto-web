import type { BadgeTone } from '@/components/ui/badge'
import { formatQuantity } from '@/lib/format'

export interface StockInfo {
  label: string
  tone: BadgeTone
  /** True when the minimum order cannot currently be met. */
  unavailable: boolean
}

/**
 * Availability from the real `available_stock` field. `null`/`undefined` means the seller does
 * not track stock, so nothing is claimed.
 */
export function stockInfo(
  stock: number | null | undefined,
  minimumOrder: number,
  unit?: string | null,
): StockInfo | null {
  if (stock === null || stock === undefined) return null
  const u = unit ? ` ${unit}` : ''
  if (stock <= 0) return { label: 'Out of stock', tone: 'danger', unavailable: true }
  if (stock < minimumOrder)
    return { label: `Only ${formatQuantity(stock)}${u} left`, tone: 'warning', unavailable: true }
  if (stock <= minimumOrder * 3)
    return { label: `${formatQuantity(stock)}${u} left`, tone: 'warning', unavailable: false }
  return { label: 'In stock', tone: 'success', unavailable: false }
}
