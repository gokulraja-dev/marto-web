import type { Role } from '@/types/role'

/** Where a signed-in user lands when they have no specific destination. */
export function homePathFor(role: Role | undefined): string {
  if (role === 'SELLER') return '/seller'
  if (role === 'ADMIN') return '/admin'
  return '/'
}
