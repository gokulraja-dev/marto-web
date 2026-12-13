import { apiClient } from '@/lib/api-client'
import type { Conversation, Message, ReadResponse } from '../types'

/** GET /conversations — bare array, the caller's conversations, most recently active first. */
export async function fetchConversations() {
  return (await apiClient.get<Conversation[]>('/conversations')).data
}

/** GET /conversations/{order_id}/messages — oldest first. `limit` ≤ 100. Does NOT mark as read. */
export async function fetchMessagesPage(orderId: number, skip: number, limit: number) {
  return (
    await apiClient.get<Message[]>(`/conversations/${orderId}/messages`, {
      params: { skip, limit },
    })
  ).data
}

/** POST /conversations/{order_id}/messages — responds with the created message. */
export async function postMessage(orderId: number, message: string) {
  return (await apiClient.post<Message>(`/conversations/${orderId}/messages`, { message })).data
}

/** PATCH /conversations/{order_id}/read — marks the OTHER participant's messages as read. */
export async function markConversationRead(orderId: number) {
  return (await apiClient.patch<ReadResponse>(`/conversations/${orderId}/read`)).data
}
