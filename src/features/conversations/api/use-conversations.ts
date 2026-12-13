import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useBuyerOrders, useSellerOrders, type Order } from '@/features/orders'
import { getErrorStatus } from '@/lib/errors'
import { useAuthStore } from '@/stores/auth-store'
import { fetchHistory, mergeMessages } from '../history'
import type { Message } from '../types'
import { fetchConversations, markConversationRead, postMessage } from './conversations-api'

export const CONVERSATIONS_KEY = ['conversations'] as const
export const conversationListKey = [...CONVERSATIONS_KEY, 'list'] as const
export const messagesKey = (orderId: number | undefined) =>
  [...CONVERSATIONS_KEY, 'messages', orderId] as const

const LIST_POLL_MS = 30_000
const THREAD_POLL_MS = 10_000

function useIsParticipant() {
  return useAuthStore(
    (s) => s.status === 'authenticated' && (s.user?.role === 'BUYER' || s.user?.role === 'SELLER'),
  )
}

/**
 * The caller's conversations. Polled while the tab is visible (TanStack pauses intervals in
 * hidden tabs) and refetched on focus, which the global defaults turn off.
 */
export function useConversations() {
  const enabled = useIsParticipant()
  return useQuery({
    queryKey: conversationListKey,
    queryFn: fetchConversations,
    enabled,
    staleTime: 0,
    refetchInterval: LIST_POLL_MS,
    refetchOnWindowFocus: true,
  })
}

/**
 * Order number/status for the conversation list. The conversations API has none, so orders
 * come from the buyer's or the seller's own order list (first 100). A conversation whose order
 * isn't in that window simply has no entry: callers fall back to "Order #id".
 */
export function useConversationOrders() {
  const buyer = useBuyerOrders(1, 100)
  const seller = useSellerOrders(1, 100)
  const items = [...(buyer.data?.items ?? []), ...(seller.data?.items ?? [])]
  return {
    ordersById: new Map<number, Order>(items.map((o) => [o.id, o])),
    loading: buyer.isLoading || seller.isLoading,
  }
}

/**
 * The whole thread, kept as one cached array. The first fetch loads everything; later polls
 * re-read only the last 50 loaded messages plus anything newer and merge them by id. Read-state
 * changes to older messages are therefore not refreshed until the thread is reloaded.
 */
export function useMessages(orderId: number | undefined) {
  const queryClient = useQueryClient()
  const enabled = useIsParticipant() && orderId !== undefined
  const key = messagesKey(orderId)
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      const loaded = queryClient.getQueryData<Message[]>(key) ?? []
      const fetched = await fetchHistory(orderId!, loaded.length)
      // Merge into the cache as it is now, so a message sent while this poll was in flight
      // isn't dropped.
      return mergeMessages(queryClient.getQueryData<Message[]>(key) ?? [], fetched)
    },
    enabled,
    staleTime: 0,
    refetchOnWindowFocus: true,
    // A 404 is final (not your order); anything else keeps polling.
    refetchInterval: (query) =>
      getErrorStatus(query.state.error) === 404 ? false : THREAD_POLL_MS,
  })
}

/** Hook-level callbacks, like the other features, so they still fire after unmount. */
export function useSendMessage(orderId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (message: string) => postMessage(orderId, message),
    onSuccess: (created) => {
      queryClient.setQueryData<Message[]>(messagesKey(orderId), (old) =>
        mergeMessages(old ?? [], [created]),
      )
      // The conversation's `updated_at` moved.
      void queryClient.invalidateQueries({ queryKey: conversationListKey })
    },
  })
}

/** Marks the other participant's messages as read; `ids` are the ones this call is about. */
export function useMarkRead(orderId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (ids: number[]) => ({ ids, ...(await markConversationRead(orderId)) }),
    onSuccess: ({ ids }) => {
      // Only the messages that were unread when the request was sent: newer ones that arrived
      // meanwhile may still be unread on the server.
      const read = new Set(ids)
      queryClient.setQueryData<Message[]>(messagesKey(orderId), (old) =>
        old?.map((m) => (read.has(m.id) ? { ...m, is_read: true } : m)),
      )
    },
  })
}
