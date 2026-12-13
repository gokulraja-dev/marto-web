// Mirrors the backend ConversationResponse / MessageResponse (bare arrays, no pagination envelope).
// Timestamps are naive UTC strings: parse them with `parseApiDate`.
export interface Conversation {
  id: number
  order_id: number
  /** A USER id. */
  buyer_id: number
  /** A SELLER-table id, NOT a user id. Never compare it with the authenticated user's id. */
  seller_id: number
  created_at: string
  updated_at: string
}

export interface Message {
  id: number
  conversation_id: number
  /** A user id: `sender_id === user.id` means "sent by me". */
  sender_id: number
  message: string
  /** For my own messages: the other participant has read it. */
  is_read: boolean
  created_at: string
}

/** PATCH /conversations/{order_id}/read */
export interface ReadResponse {
  message: string
  updated_count: number
}
