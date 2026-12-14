import { formatPrice, formatQuantity } from '@/lib/format'
import type { Cart } from '@/features/cart'

/** Read-only, seller-grouped view of the cart. Prices come from the cart; nothing is computed here. */
export function CheckoutOrderReview({ cart }: { cart: Cart }) {
  return (
    <div className="space-y-5">
      {cart.seller_groups.map((group) => (
        <section
          key={group.seller_id}
          aria-labelledby={`review-seller-${group.seller_id}`}
          className="surface overflow-hidden"
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-line bg-sage/40 px-5 py-4">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Sold by
              </p>
              <h3
                id={`review-seller-${group.seller_id}`}
                className="[overflow-wrap:anywhere] text-lg font-semibold text-forest"
              >
                {group.seller_name}
              </h3>
            </div>
            <p className="shrink-0 text-right text-sm text-ink-muted">
              Subtotal{' '}
              <span className="font-mono font-medium text-forest">
                {group.subtotal === null ? 'Price on request' : formatPrice(group.subtotal)}
              </span>
            </p>
          </div>
          <ul className="divide-y divide-line px-5">
            {group.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="[overflow-wrap:anywhere] font-medium text-forest">
                    {item.product_name}
                  </p>
                  <p className="mt-1 font-mono text-sm text-ink-muted">
                    {formatQuantity(item.quantity)} {item.unit}
                    {item.unit_price !== null && ` × ${formatPrice(item.unit_price)}`}
                  </p>
                </div>
                <p className="shrink-0 text-right font-mono text-sm text-forest">
                  {item.line_total === null ? 'Price on request' : formatPrice(item.line_total)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
