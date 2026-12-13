import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CART_KEY } from '@/features/cart'
import type { CheckoutRequest, CheckoutResponse } from '../types'
import { checkout } from './checkout-api'

export interface CheckoutVariables {
  payload: CheckoutRequest
  /** Seller names from the cart the buyer reviewed, keyed by seller id. */
  sellerNames: Record<number, string>
}

/**
 * Callbacks are hook-level so they still run if the page unmounts. The cart is refetched after
 * every outcome (also errors) so a stale view re-syncs; it is never cleared locally. There is no
 * orders query yet, so nothing else to invalidate.
 */
export function useCheckout(
  onSuccess?: (data: CheckoutResponse, variables: CheckoutVariables) => void,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (variables: CheckoutVariables) => checkout(variables.payload),
    onSuccess,
    onSettled: () => queryClient.invalidateQueries({ queryKey: CART_KEY }),
  })
}
