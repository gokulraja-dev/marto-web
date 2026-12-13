import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { cancelOrder, confirmOrderReceipt, fetchBuyerOrders, fetchOrder } from './orders-api'

export const ORDERS_KEY = ['orders'] as const
export const ORDERS_PAGE_SIZE = 20

function useIsBuyer() {
  return useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'BUYER')
}

/** One page of the buyer's orders. The previous page stays on screen while the next loads. */
export function useBuyerOrders(page: number, limit = ORDERS_PAGE_SIZE) {
  const isBuyer = useIsBuyer()
  return useQuery({
    queryKey: [...ORDERS_KEY, 'list', { page, limit }],
    queryFn: () => fetchBuyerOrders(page, limit),
    enabled: isBuyer,
    placeholderData: keepPreviousData,
  })
}

/** `orderId` is undefined for a malformed URL segment: no request is made for it. */
export function useOrder(orderId: number | undefined) {
  const isBuyer = useIsBuyer()
  return useQuery({
    queryKey: [...ORDERS_KEY, 'detail', orderId],
    queryFn: () => fetchOrder(orderId!),
    enabled: isBuyer && orderId !== undefined,
  })
}

interface Callbacks {
  onSuccess?: () => void
  onError?: (error: unknown) => void
}

// Callbacks are hook-level so they still fire if the component unmounts. Nothing is changed
// optimistically; every outcome (also errors, e.g. a lost race) refetches the list and detail
// so the screen shows the status the backend actually has.
function useOrderMutation(
  mutationFn: (orderId: number) => Promise<unknown>,
  callbacks?: Callbacks,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: callbacks?.onSuccess,
    onError: callbacks?.onError,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
  })
}

export const useCancelOrder = (c?: Callbacks) => useOrderMutation(cancelOrder, c)
export const useConfirmReceipt = (c?: Callbacks) => useOrderMutation(confirmOrderReceipt, c)
