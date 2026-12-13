import { formatQuantity, roundQuantity } from '@/lib/format'
import type { Product } from './types'

/** `available_stock` is physical stock; `null` means inventory is not tracked. */
export const isTracked = (p: Product) => p.available_stock !== null

/** Sellable = physical − reserved. Only meaningful for tracked products. */
export function sellableStock(p: Product) {
  return p.available_stock === null ? null : roundQuantity(p.available_stock - p.reserved_stock)
}

export const fmt = formatQuantity
