import { apiClient } from '@/lib/api-client'
import type { Cart } from '../types'

interface Message {
  message: string
}

/** GET /cart — creates the buyer's cart on first call. */
export async function fetchCart() {
  return (await apiClient.get<Cart>('/cart')).data
}

/** POST /cart/items — ADDS to an existing line's quantity (it does not replace it). */
export async function addToCart(payload: { product_id: number; quantity: number }) {
  return (await apiClient.post<Message>('/cart/items', payload)).data
}

/** PATCH /cart/items/{id} — sets the exact quantity. */
export async function updateCartItem(payload: { id: number; quantity: number }) {
  return (
    await apiClient.patch<Message>(`/cart/items/${payload.id}`, { quantity: payload.quantity })
  ).data
}

/** DELETE /cart/items/{id} */
export async function removeCartItem(id: number) {
  return (await apiClient.delete<Message>(`/cart/items/${id}`)).data
}

/** DELETE /cart */
export async function clearCart() {
  return (await apiClient.delete<Message>('/cart')).data
}
