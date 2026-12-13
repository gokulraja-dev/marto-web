import { apiClient } from '@/lib/api-client'
import type { OrderListPage } from '@/features/orders'
import type { OrderStatus } from '@/types/order'
import type { SellerOrderAction, SellerOrderActionResponse } from '../types'

/** GET /orders/seller — newest first. `status` is omitted entirely for "all orders". */
export async function fetchSellerOrderList(page: number, limit: number, status?: OrderStatus) {
  return (
    await apiClient.get<OrderListPage>('/orders/seller', {
      params: { page, limit, ...(status ? { status } : {}) },
    })
  ).data
}

/** PATCH /orders/seller/{id}/accept | reject | dispatch | delivered (no request body). */
export async function runSellerOrderAction(orderId: number, action: SellerOrderAction) {
  return (await apiClient.patch<SellerOrderActionResponse>(`/orders/seller/${orderId}/${action}`))
    .data
}
