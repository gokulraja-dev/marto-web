import { z } from 'zod'
import { categoryNameError, hasLatinAlphanumeric } from '../categories/schemas'
import type { Product, ProductCreatePayload, ProductUpdatePayload } from './types'

// Limits mirror the backend `ProductCreate` / `ProductUpdate` schemas.
// Numbers are typed into text inputs, so the form works with strings and parses them here.
const toNumber = (s: string) => (s.trim() === '' ? NaN : Number(s))

export const productNameError = categoryNameError.replace('the name', 'the product name')

const base = z.object({
  category_id: z.string().min(1, 'Choose a category'),
  name: z
    .string()
    .trim()
    .min(1, 'Product name is required')
    .max(200, 'Product name must be at most 200 characters')
    .refine(hasLatinAlphanumeric, productNameError),
  description: z.string().trim(),
  price_mode: z.enum(['priced', 'request']),
  price: z.string().trim(),
  unit: z.string().trim().min(1, 'Unit is required').max(30, 'Unit must be at most 30 characters'),
  minimum_order_quantity: z.string().trim(),
})

type BaseValues = z.infer<typeof base>

function checkCommon(v: BaseValues, ctx: z.RefinementCtx) {
  if (v.price_mode === 'priced') {
    const p = toNumber(v.price)
    if (!Number.isFinite(p) || p <= 0) {
      ctx.addIssue({ code: 'custom', path: ['price'], message: 'Enter a price greater than 0' })
    }
  }
  const moq = toNumber(v.minimum_order_quantity)
  if (!Number.isFinite(moq) || moq <= 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['minimum_order_quantity'],
      message: 'Enter a minimum order quantity greater than 0',
    })
  }
}

export const productEditSchema = base.superRefine(checkCommon)
export type ProductEditValues = z.infer<typeof productEditSchema>

export const productCreateSchema = base
  .extend({
    inventory_mode: z.enum(['tracked', 'untracked']),
    available_stock: z.string().trim(),
  })
  .superRefine((v, ctx) => {
    checkCommon(v, ctx)
    if (v.inventory_mode === 'tracked') {
      const s = toNumber(v.available_stock)
      if (!Number.isFinite(s) || s < 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['available_stock'],
          message: 'Enter the starting stock (0 or more)',
        })
      }
    }
  })
export type ProductCreateValues = z.infer<typeof productCreateSchema>

export const newProductDefaults: ProductCreateValues = {
  category_id: '',
  name: '',
  description: '',
  price_mode: 'priced',
  price: '',
  unit: '',
  minimum_order_quantity: '1',
  inventory_mode: 'tracked',
  available_stock: '',
}

export function toEditValues(p: Product): ProductEditValues {
  return {
    category_id: String(p.category_id),
    name: p.name,
    description: p.description ?? '',
    price_mode: p.price === null ? 'request' : 'priced',
    price: p.price === null ? '' : String(p.price),
    unit: p.unit,
    minimum_order_quantity: String(p.minimum_order_quantity),
  }
}

/** "Price on request" is `null`; zero is never used for it. */
function priceOf(v: BaseValues): number | null {
  return v.price_mode === 'request' ? null : toNumber(v.price)
}

export function toCreatePayload(v: ProductCreateValues): ProductCreatePayload {
  return {
    category_id: Number(v.category_id),
    name: v.name,
    description: v.description || null,
    price: priceOf(v),
    unit: v.unit,
    minimum_order_quantity: toNumber(v.minimum_order_quantity),
    // Untracked inventory is `null`, which is not the same as 0 stock.
    available_stock: v.inventory_mode === 'tracked' ? toNumber(v.available_stock) : null,
  }
}

/** Only the fields that differ from the saved product; empty → nothing to save. */
export function toUpdatePayload(v: ProductEditValues, p: Product): ProductUpdatePayload {
  const out: ProductUpdatePayload = {}
  if (Number(v.category_id) !== p.category_id) out.category_id = Number(v.category_id)
  if (v.name !== p.name) out.name = v.name
  if ((v.description || null) !== (p.description || null)) out.description = v.description || null
  const price = priceOf(v)
  if (price !== p.price) out.price = price
  if (v.unit !== p.unit) out.unit = v.unit
  const moq = toNumber(v.minimum_order_quantity)
  if (moq !== p.minimum_order_quantity) out.minimum_order_quantity = moq
  return out
}

/** A signed change to physical stock: "+10" adds, "-5" removes. Zero is not allowed. */
export const stockAdjustmentSchema = z.object({
  amount: z
    .string()
    .trim()
    .refine((s) => Number.isFinite(toNumber(s)), 'Enter a number, e.g. 10 or -5')
    .refine((s) => toNumber(s) !== 0, 'The change can’t be zero'),
})
export type StockAdjustmentValues = z.infer<typeof stockAdjustmentSchema>

export const adjustmentAmount = (v: StockAdjustmentValues) => toNumber(v.amount)
