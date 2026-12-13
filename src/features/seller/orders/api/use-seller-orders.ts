import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ORDERS_KEY } from '@/features/orders'
import { useAuthStore } from '@/stores/auth-store'
import type { OrderStatus } from '@/types/order'
import type { SellerOrderAction } from '../types'
import { fetchSellerOrderList, runSellerOrderAction } from './orders-api'

export const SELLER_ORDERS_PAGE_SIZE = 20

/**
 * One page of the seller's orders, optionally for one status. The key sits under ORDERS_KEY, so
 * every order mutation refreshes it. With no status it has the same shape as the unfiltered
 * list the conversations feature reads, so the two share a cache entry.
 */
export function useSellerOrderList(page: number, status?: OrderStatus) {
  const isSeller = useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'SELLER')
  const limit = SELLER_ORDERS_PAGE_SIZE
  return useQuery({
    queryKey: [...ORDERS_KEY, 'seller', 'list', { page, limit, status }],
    queryFn: () => fetchSellerOrderList(page, limit, status),
    enabled: isSeller,
    placeholderData: keepPreviousData,
  })
}

interface Callbacks {
  onSuccess?: (message: string) => void
  onError?: (error: unknown) => void
}

/**
 * One mutation per action. Never retried (`retry: 0`): if the first attempt succeeded but its
 * response was lost, a retry could act on an order that has already moved on. Nothing is
 * changed optimistically; every outcome, errors included, refetches orders from the server.
 */
export function useSellerOrderAction(action: SellerOrderAction, callbacks?: Callbacks) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (orderId: number) => runSellerOrderAction(orderId, action),
    retry: 0,
    onSuccess: (data) => callbacks?.onSuccess?.(data.message),
    onError: callbacks?.onError,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
  })
}
