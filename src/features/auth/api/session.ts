import axios from 'axios'
import { apiClient } from '@/lib/api-client'
import { queryClient } from '@/lib/query-client'
import { useAuthStore } from '@/stores/auth-store'
import { fetchCurrentUser, refreshSession } from './auth-api'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Set once a request has been retried after a token refresh; it is never retried twice. */
    _retried?: boolean
  }
}

const store = () => useAuthStore.getState()

// Requests to these endpoints never trigger a refresh.
const AUTH_ENDPOINTS = ['/auth/login', '/auth/refresh', '/auth/logout']
const isAuthEndpoint = (url?: string) =>
  !!url && AUTH_ENDPOINTS.some((path) => url.split('?')[0].endsWith(path))

/** Drop all session state and cached server data (logout, or a refresh that failed). */
export function endSession(options?: { byUser?: boolean }) {
  store().setAnonymous(options)
  queryClient.clear()
}

// One refresh at a time: every request that fails with 401 meanwhile awaits the same promise.
let refreshInFlight: Promise<string> | null = null

function refreshAccessToken() {
  refreshInFlight ??= refreshSession()
    .then(({ access_token }) => {
      store().setAccessToken(access_token)
      return access_token
    })
    .finally(() => {
      refreshInFlight = null
    })
  return refreshInFlight
}

let installed = false

/** Attach the Bearer token and transparently refresh it on 401. Call once, before rendering. */
export function installSessionInterceptors() {
  if (installed) return
  installed = true

  apiClient.interceptors.request.use((config) => {
    const { accessToken } = store()
    if (accessToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  })

  apiClient.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error)) throw error
      const config = error.config
      const { accessToken } = store()

      // Only a 401 on a protected request we have a token for, never retried twice. 403 is a
      // permission problem, not an expired token.
      if (
        error.response?.status !== 401 ||
        !config ||
        config._retried ||
        isAuthEndpoint(config.url) ||
        !accessToken
      ) {
        throw error
      }
      config._retried = true

      try {
        // If another request already refreshed after this one was sent, just use the new token.
        const stale = config.headers.Authorization !== `Bearer ${accessToken}`
        const token = stale ? accessToken : await refreshAccessToken()
        config.headers.Authorization = `Bearer ${token}`
      } catch {
        endSession()
        throw error
      }
      return apiClient(config)
    },
  )
}

let restoring: Promise<void> | null = null

/**
 * Startup session restoration: refresh (cookie) -> store token -> GET /auth/me (real role).
 * Any failure leaves an anonymous session. Safe to call repeatedly (e.g. StrictMode).
 */
export function restoreSession() {
  restoring ??= (async () => {
    try {
      const { access_token } = await refreshSession()
      store().setAccessToken(access_token)
      store().setUser(await fetchCurrentUser())
    } catch {
      store().setAnonymous()
    }
  })()
  return restoring
}
