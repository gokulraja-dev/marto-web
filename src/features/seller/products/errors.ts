import { getErrorMessage, getErrorStatus, getFieldErrors } from '@/lib/errors'
import { productNameError } from './schemas'

export type ProductField =
  | 'category_id'
  | 'name'
  | 'description'
  | 'price'
  | 'unit'
  | 'minimum_order_quantity'
  | 'available_stock'

export interface ProductFormError {
  field?: ProductField
  message: string
}

const FIELDS: ProductField[] = [
  'category_id',
  'name',
  'description',
  'price',
  'unit',
  'minimum_order_quantity',
  'available_stock',
]

/** Maps create/update failures (backend `detail` strings) onto the field they concern. */
export function mapProductFormError(error: unknown): ProductFormError[] {
  const status = getErrorStatus(error)
  const detail = getErrorMessage(error)
  if (status === 422) {
    const mapped = Object.entries(getFieldErrors(error))
      .filter(([k]) => (FIELDS as string[]).includes(k))
      .map(([k, message]) => ({ field: k as ProductField, message }))
    if (mapped.length > 0) return mapped
  }
  if (status === 409) {
    return [{ field: 'name', message: 'You already have a product with this name.' }]
  }
  if (status === 400 && /invalid product name/i.test(detail)) {
    return [{ field: 'name', message: productNameError }]
  }
  if (status === 400 && /unit/i.test(detail)) return [{ field: 'unit', message: detail }]
  if ((status === 400 || status === 404) && /categor/i.test(detail)) {
    return [{ field: 'category_id', message: detail }]
  }
  return [{ message: detail }]
}

/** The 409 on a stock adjustment is a business rule, so its explanation is shown as written. */
export function stockAdjustmentError(error: unknown) {
  return getErrorMessage(error)
}
