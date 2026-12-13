import type { Role } from '@/types/role'

// Mirrors GET /auth/me (note: `firstname` / `lastname` have no underscore).
export interface AuthUser {
  id: number
  firstname: string
  lastname: string
  email: string
  role: Role
  is_active: boolean
}
