import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { categoryNameError } from './schemas'

export interface CategoryFormError {
  field?: 'name' | 'domain_id'
  message: string
}

/** Maps create/update failures (backend `detail` strings) onto the field they concern. */
export function mapCategoryFormError(error: unknown): CategoryFormError {
  const status = getErrorStatus(error)
  const detail = getErrorMessage(error)
  if (status === 409) {
    return { field: 'name', message: 'You already have a category with this name in this domain.' }
  }
  if (status === 400 && /name/i.test(detail)) {
    return { field: 'name', message: /invalid/i.test(detail) ? categoryNameError : detail }
  }
  if (status === 400 && /domain/i.test(detail)) {
    return { field: 'domain_id', message: 'That domain is no longer available. Choose another.' }
  }
  return { message: detail }
}

export const DELETE_CONFLICT_MESSAGE =
  'This category can’t be deleted while products reference it. Move or delete those products first, or deactivate the category instead.'
