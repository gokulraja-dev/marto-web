import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/format'
import type { Cart } from '../types'

/** Order overview. Checkout is not built yet, so its button is disabled and says so. */
export function CartSummary({ cart }: { cart: Cart }) {
  return (
    <aside
      aria-label="Cart summary"
      className="border border-line bg-white p-6 lg:sticky lg:top-24"
    >
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Summary</p>
      <dl className="mt-5 divide-y divide-line">
        <div className="flex justify-between py-3 text-sm">
          <dt className="text-ink-muted">Items</dt>
          <dd className="font-mono text-forest">{cart.total_items}</dd>
        </div>
        <div className="flex justify-between py-3 text-sm">
          <dt className="text-ink-muted">
            {cart.seller_groups.length === 1 ? 'Seller' : 'Sellers'}
          </dt>
          <dd className="font-mono text-forest">{cart.seller_groups.length}</dd>
        </div>
        <div className="flex items-baseline justify-between py-4">
          <dt className="font-medium text-forest">Total</dt>
          <dd className="font-mono text-2xl font-medium text-forest">
            {cart.total_amount === null ? (
              <span className="text-base">Price on request</span>
            ) : (
              formatPrice(cart.total_amount)
            )}
          </dd>
        </div>
      </dl>

      {cart.total_amount === null && (
        <p className="text-sm text-ink-muted">
          Some items are priced on request, so a total can’t be calculated. Agree the price with the
          seller.
        </p>
      )}

      <Button size="lg" className="mt-6 w-full" disabled>
        Proceed to checkout
      </Button>
      <p className="mt-3 text-sm text-ink-muted">Checkout isn’t available yet.</p>
      <p className="mt-4 border-t border-line pt-4 text-sm text-ink-muted">
        Payment and delivery terms are agreed directly with each seller.
      </p>
    </aside>
  )
}
