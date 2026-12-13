import { apiClient } from '@/lib/api-client'
import type { CheckoutRequest, CheckoutResponse } from '../types'

/** Longer than a normal request so a slow commit isn't mistaken for a lost one. */
const CHECKOUT_TIMEOUT_MS = 30_000

/** POST /orders/checkout → 201. The backend reads the buyer's cart; no items are sent. */
export async function checkout(payload: CheckoutRequest) {
  return (
    await apiClient.post<CheckoutResponse>('/orders/checkout', payload, {
      timeout: CHECKOUT_TIMEOUT_MS,
    })
  ).data
}
