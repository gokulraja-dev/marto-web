import { parseApiDate } from '@/lib/date'
import { fetchMessagesPage } from './api/conversations-api'
import type { Message } from './types'

// The backend returns messages oldest-first with no total or cursor, so the thread is loaded
// with `skip`/`limit` only. Messages are append-only (no edit/delete endpoint), which keeps
// `skip` offsets stable between requests.
export const PAGE_SIZE = 100
/** Re-read this many already-loaded messages on every poll, to pick up recent read states. */
export const TAIL_OVERLAP = 50
/** Upper bound on requests per refresh (20 000 messages); the next poll continues from there. */
export const MAX_PAGES = 200

const time = (m: Message) => parseApiDate(m.created_at)?.getTime() ?? 0

/** Merge by id (incoming wins, so fresh `is_read` replaces stale), ascending like the server. */
export function mergeMessages(existing: readonly Message[], incoming: readonly Message[]) {
  const byId = new Map<number, Message>()
  for (const m of existing) byId.set(m.id, m)
  for (const m of incoming) byId.set(m.id, m)
  return [...byId.values()].sort((a, b) => time(a) - time(b) || a.id - b.id)
}

/** First offset to request: everything for a fresh load, otherwise the last 50 loaded + new. */
export function startOffset(loadedCount: number) {
  return Math.max(0, loadedCount - TAIL_OVERLAP)
}

/**
 * Fetch from `startOffset(loadedCount)` to the end, one page at a time (each offset depends on
 * the previous response, so never concurrently). Stops at the first page shorter than
 * PAGE_SIZE, or after MAX_PAGES requests.
 */
export async function fetchHistory(orderId: number, loadedCount: number) {
  const collected: Message[] = []
  let skip = startOffset(loadedCount)
  for (let page = 0; page < MAX_PAGES; page++) {
    const batch = await fetchMessagesPage(orderId, skip, PAGE_SIZE)
    collected.push(...batch)
    if (batch.length < PAGE_SIZE) break
    skip += PAGE_SIZE
  }
  return collected
}
