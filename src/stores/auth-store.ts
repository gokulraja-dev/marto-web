import { create } from 'zustand'
import type { AuthUser } from '@/types/user'

export type SessionStatus = 'initializing' | 'anonymous' | 'authenticated'

interface AuthState {
  /** `initializing` until startup session restoration finishes. */
  status: SessionStatus
  /** Held in memory only. Never persist it: a page reload restores it via the refresh cookie. */
  accessToken: string | null
  user: AuthUser | null
  /** True when the user chose to sign out (route guards then go home instead of to /login). */
  signedOutByUser: boolean
  setAccessToken: (token: string) => void
  setUser: (user: AuthUser) => void
  setAnonymous: (options?: { byUser?: boolean }) => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  status: 'initializing',
  accessToken: null,
  user: null,
  signedOutByUser: false,
  setAccessToken: (accessToken) => set({ accessToken }),
  setUser: (user) => set({ user, status: 'authenticated', signedOutByUser: false }),
  setAnonymous: ({ byUser = false } = {}) =>
    set({ status: 'anonymous', accessToken: null, user: null, signedOutByUser: byUser }),
}))
