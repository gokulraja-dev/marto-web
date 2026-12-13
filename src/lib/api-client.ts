import axios from 'axios'
import { API_BASE_URL } from '@/lib/config'

/**
 * Single Axios instance. Feature `api/` modules import this; components never do.
 * `withCredentials` lets the browser send the HttpOnly refresh cookie. Bearer-token and
 * refresh handling are installed by `features/auth` (see `installSessionInterceptors`).
 */
export const apiClient = axios.create({ baseURL: API_BASE_URL, withCredentials: true })
