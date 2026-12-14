import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useCart } from '../api/use-cart'

/** Header cart icon with an item-count badge (`total_items`). Buyers only. */
export function CartLink() {
  const isBuyer = useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'BUYER')
  const { data } = useCart()
  if (!isBuyer) return null

  const count = data?.total_items ?? 0
  return (
    <Link
      to="/cart"
      aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
      className="relative grid size-10 place-items-center rounded-full text-forest transition-colors hover:bg-sage"
    >
      <ShoppingBag aria-hidden className="size-5" />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-lime px-1 text-[10px] font-semibold leading-none text-forest ring-2 ring-ivory"
        >
          {count}
        </span>
      )}
    </Link>
  )
}
