import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { addToCart, clearCart, fetchCart, removeCartItem, updateCartItem } from './cart-api'

export const CART_KEY = ['cart'] as const

/** The buyer's cart. Only fetched for a signed-in BUYER; anyone else never calls /cart. */
export function useCart() {
  const isBuyer = useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'BUYER')
  return useQuery({ queryKey: CART_KEY, queryFn: fetchCart, enabled: isBuyer })
}

// Every cart mutation refetches the cart afterwards (also on error, so a stale view re-syncs,
// e.g. "Cart item not found" after the item was removed elsewhere).
function useCartMutation<TVariables>(mutationFn: (variables: TVariables) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: CART_KEY }),
  })
}

export const useAddToCart = () => useCartMutation(addToCart)
export const useUpdateCartItem = () => useCartMutation(updateCartItem)
export const useRemoveCartItem = () => useCartMutation(removeCartItem)
export const useClearCart = () => useCartMutation(clearCart)
