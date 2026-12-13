import { fmt, isTracked, sellableStock } from '../stock'
import type { Product } from '../types'

/**
 * Tracked: physical, reserved and sellable (physical − reserved) side by side.
 * Untracked (`available_stock === null`): just "Inventory not tracked", never a zero.
 */
export function InventorySummary({ product: p, compact }: { product: Product; compact?: boolean }) {
  if (!isTracked(p)) {
    return (
      <p className="text-sm text-ink-muted">
        Inventory not tracked{compact ? '' : ' — no stock limit is enforced for this product.'}
      </p>
    )
  }
  const sellable = sellableStock(p) ?? 0
  const rows: [string, string, boolean?][] = [
    ['Physical stock', fmt(p.available_stock ?? 0)],
    ['Reserved', fmt(p.reserved_stock)],
    ['Sellable', fmt(sellable), true],
  ]
  return (
    <dl className={compact ? 'flex flex-wrap gap-x-4 gap-y-1 text-sm' : 'grid grid-cols-3 gap-4'}>
      {rows.map(([label, value, strong]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-ink-muted">{label}</dt>
          <dd className={strong ? 'font-semibold text-forest' : 'text-charcoal'}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
