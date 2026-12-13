import { RootLayout } from '@/app/layouts/root-layout'
import { SellerLayout } from '@/app/layouts/seller-layout'
import { useAuthStore } from '@/stores/auth-store'

/**
 * For pages shared by buyers and sellers: sellers get the seller shell, everyone else (buyers,
 * and anonymous/admin users who are then turned away by the guard inside) the public shell.
 */
export function RoleAwareLayout() {
  const role = useAuthStore((s) => (s.status === 'authenticated' ? s.user?.role : undefined))
  return role === 'SELLER' ? <SellerLayout /> : <RootLayout />
}
