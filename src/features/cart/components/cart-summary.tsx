import { Link } from 'react-router-dom'
import { ArrowRight, MessagesSquare, ShieldCheck } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { formatPrice, formatQuantity } from '@/lib/format'
import type { Cart } from '../types'

/** Order overview with the entry point to checkout. All figures come from the cart response. */
export function CartSummary({ cart }: { cart: Cart }) {
  const sellers = cart.seller_groups.length
  return (
    <aside
      aria-label="Cart summary"
      className="rounded-3xl bg-paper p-6 shadow-lift ring-1 ring-line lg:sticky lg:top-36"
    >
      <h2 className="text-title font-semibold text-forest">Summary</h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-muted">Products</dt>
          <dd className="font-medium text-forest tabular-nums">{cart.total_items}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-muted">Total quantity</dt>
          <dd className="font-medium text-forest tabular-nums">
            {formatQuantity(cart.total_quantity)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-muted">Order requests</dt>
          <dd className="font-medium text-forest tabular-nums">{sellers}</dd>
        </div>
        {cart.seller_groups.map((g) => (
          <div key={g.seller_id} className="flex justify-between gap-4 pl-3 text-xs">
            <dt className="min-w-0 truncate text-ink-muted">{g.seller_name}</dt>
            <dd className="shrink-0 text-charcoal tabular-nums">
              {g.subtotal === null ? 'Price on request' : formatPrice(g.subtotal)}
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <dt className="font-semibold text-forest">Total</dt>
          <dd className="text-2xl font-semibold tracking-tight text-forest tabular-nums">
            {cart.total_amount === null ? (
              <span className="text-base">Price on request</span>
            ) : (
              formatPrice(cart.total_amount)
            )}
          </dd>
        </div>
      </dl>

      {cart.total_amount === null && (
        <p className="mt-3 rounded-xl bg-warning-soft px-3 py-2 text-xs leading-relaxed text-warning">
          Some items are priced on request, so a total can’t be calculated. Agree the price with the
          seller.
        </p>
      )}

      <Link to="/checkout" className={`${buttonStyles({ size: 'lg' })} mt-6 w-full`}>
        Proceed to checkout <ArrowRight aria-hidden className="size-4" />
      </Link>

      <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-xs leading-relaxed text-ink-muted">
        <li className="flex gap-2">
          <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-forest" />
          No payment is taken on Marto. You agree payment and delivery with each seller.
        </li>
        {sellers > 1 && (
          <li className="flex gap-2">
            <MessagesSquare aria-hidden className="mt-0.5 size-4 shrink-0 text-forest" />
            Checkout sends one order request to each of the {sellers} sellers, each with its own
            conversation.
          </li>
        )}
      </ul>
    </aside>
  )
}
