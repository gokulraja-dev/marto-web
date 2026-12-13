import { apiClient } from '@/lib/api-client'
import type { Order, OrderActionResponse, OrdersPage } from '../types'

/** GET /orders/buyer — newest first. `page` ≥ 1, `limit` 1–100. */
export async function fetchBuyerOrders(page: number, limit: number) {
  return (await apiClient.get<OrdersPage>('/orders/buyer', { params: { page, limit } })).data
}

/** GET /orders/seller — the seller's own orders, newest first. `page` ≥ 1, `limit` 1–100. */
export async function fetchSellerOrders(page: number, limit: number) {
  return (await apiClient.get<OrdersPage>('/orders/seller', { params: { page, limit } })).data
}

/** GET /orders/{id} — 404 when the order doesn't exist or isn't the buyer's. */
export async function fetchOrder(orderId: number) {
  return (await apiClient.get<Order>(`/orders/${orderId}`)).data
}

/** PATCH /orders/buyer/{id}/cancel — allowed for REQUESTED and ACCEPTED orders. */
export async function cancelOrder(orderId: number) {
  return (await apiClient.patch<OrderActionResponse>(`/orders/buyer/${orderId}/cancel`)).data
}

/** PATCH /orders/buyer/{id}/confirm-receipt — allowed for DELIVERED orders. */
export async function confirmOrderReceipt(orderId: number) {
  return (await apiClient.patch<OrderActionResponse>(`/orders/buyer/${orderId}/confirm-receipt`))
    .data
}
