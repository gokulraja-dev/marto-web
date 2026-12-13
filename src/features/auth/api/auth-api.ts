import { apiClient } from '@/lib/api-client'
import type { AuthUser } from '@/types/user'

// Request/response shapes mirror the backend contract exactly.
export interface RegisterPayload {
  firstname: string
  lastname: string
  email: string
  password: string
  role: 'BUYER' | 'SELLER'
}

interface TokenResponse {
  access_token: string
  token_type: string
}

/** POST /user — role is BUYER or SELLER (ADMIN is rejected). Responds 201 `{ detail }`, no tokens. */
export async function registerUser(payload: RegisterPayload) {
  const { data } = await apiClient.post<{ detail: string }>('/user', payload)
  return data
}

/** POST /auth/login — returns the access token and sets the HttpOnly refresh cookie. */
export async function login(credentials: { email: string; password: string }) {
  const { data } = await apiClient.post<TokenResponse>('/auth/login', credentials)
  return data
}

/** POST /auth/refresh — authenticated by the refresh cookie alone; no body. */
export async function refreshSession() {
  const { data } = await apiClient.post<TokenResponse>('/auth/refresh')
  return data
}

/** POST /auth/logout — clears the refresh cookie. Does not revoke tokens server-side. */
export async function logoutRequest() {
  const { data } = await apiClient.post<{ detail: string }>('/auth/logout')
  return data
}

/** GET /auth/me — the source of truth for the user's role. */
export async function fetchCurrentUser() {
  const { data } = await apiClient.get<AuthUser>('/auth/me')
  return data
}
