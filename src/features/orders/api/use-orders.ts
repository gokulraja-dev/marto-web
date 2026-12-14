import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import {
  cancelOrder,
  confirmOrderReceipt,
  fetchBuyerOrders,
  fetchOrder,
  fetchSellerOrders,
} from './orders-api'

export const ORDERS_KEY = ['orders'] as const
export const ORDERS_PAGE_SIZE = 20

function useIsBuyer() {
  return useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'BUYER')
}

function useIsSeller() {
  return useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'SELLER')
}

/** BUYER or SELLER: the backend lets each read only their own orders. */
function useIsParticipant() {
  return useAuthStore(
    (s) => s.status === 'authenticated' && (s.user?.role === 'BUYER' || s.user?.role === 'SELLER'),
  )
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

const ALL_ORDERS_PAGE = 100

/**
 * Every order of the buyer. GET /orders/buyer only pages (no status parameter), so the My orders
 * page loads all pages (100 per request) once and filters by status on the client. That keeps
 * the status counts exact and the filtered pages full.
 */
export function useAllBuyerOrders() {
  const isBuyer = useIsBuyer()
  return useQuery({
    queryKey: [...ORDERS_KEY, 'all'],
    queryFn: async () => {
      const first = await fetchBuyerOrders(1, ALL_ORDERS_PAGE)
      const orders = [...first.items]
      for (let page = 2; page <= first.total_pages; page++) {
        orders.push(...(await fetchBuyerOrders(page, ALL_ORDERS_PAGE)).items)
      }
      return { orders, total: first.total }
    },
    enabled: isBuyer,
  })
}

/** One page of the seller's own orders (used to give conversations an order number/status). */
export function useSellerOrders(page: number, limit = ORDERS_PAGE_SIZE) {
  const isSeller = useIsSeller()
  return useQuery({
    queryKey: [...ORDERS_KEY, 'seller', 'list', { page, limit }],
    queryFn: () => fetchSellerOrders(page, limit),
    enabled: isSeller,
  })
}

/**
 * `orderId` is undefined for a malformed URL segment: no request is made for it. Works for the
 * order's buyer and seller (GET /orders/{id} returns 404 for anyone else).
 */
export function useOrder(orderId: number | undefined) {
  const isParticipant = useIsParticipant()
  return useQuery({
    queryKey: [...ORDERS_KEY, 'detail', orderId],
    queryFn: () => fetchOrder(orderId!),
    enabled: isParticipant && orderId !== undefined,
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
