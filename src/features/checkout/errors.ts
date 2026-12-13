import axios from 'axios'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'

export type CheckoutErrorKind =
  | 'address' // 404: the delivery address is gone
  | 'stale-cart' // 409: cart changed / already checked out
  | 'inventory' // 409: inventory unavailable
  | 'cart' // 400: something in the cart can't be ordered (or the cart is empty)
  | 'busy' // 503: retryable
  | 'uncertain' // no response: outcome unknown
  | 'other'

export interface CheckoutError {
  kind: CheckoutErrorKind
  message: string
  /** Seconds to wait before a manual retry (503 only, from Retry-After). */
  retryAfter?: number
}

const STALE_CART_MESSAGE =
  'Your cart changed or was already checked out. Review your cart before placing the request.'

/** Shown when the cart is found to differ from what was reviewed, before anything is sent. */
export const STALE_CART_ERROR: CheckoutError = { kind: 'stale-cart', message: STALE_CART_MESSAGE }

/** Maps the exact backend responses of POST /orders/checkout to what the buyer should see. */
export function describeCheckoutError(error: unknown): CheckoutError {
  if (axios.isAxiosError(error) && !error.response) {
    return {
      kind: 'uncertain',
      message:
        'We couldn’t confirm whether your order request was placed. Check your cart before trying again — if it is now empty, the request probably went through.',
    }
  }
  const status = getErrorStatus(error)
  const detail = getErrorMessage(error)
  if (status === 404) {
    return {
      kind: 'address',
      message: 'That delivery address is no longer available. Choose another address.',
    }
  }
  if (status === 503) {
    const header = axios.isAxiosError(error) ? error.response?.headers?.['retry-after'] : undefined
    const seconds = Number(header)
    return {
      kind: 'busy',
      message: 'Checkout is busy right now. Nothing was placed — please try again.',
      retryAfter: Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 30) : 1,
    }
  }
  if (status === 409) {
    return detail.startsWith('Inventory for')
      ? { kind: 'inventory', message: detail }
      : {
          kind: 'stale-cart',
          message: STALE_CART_MESSAGE,
        }
  }
  if (status === 400) return { kind: 'cart', message: detail }
  return { kind: 'other', message: detail }
}
