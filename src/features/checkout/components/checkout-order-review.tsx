import { PatternArt } from '@/components/illustrations/pattern-art'
import { Avatar } from '@/components/ui/avatar'
import { Photo } from '@/components/ui/photo'
import { formatPrice, formatQuantity } from '@/lib/format'
import type { Cart } from '@/features/cart'

/** Read-only, seller-grouped view of the cart. Prices come from the cart; nothing is computed here. */
export function CheckoutOrderReview({ cart }: { cart: Cart }) {
  const total = cart.seller_groups.length
  return (
    <div className="space-y-4">
      {cart.seller_groups.map((group, i) => (
        <section
          key={group.seller_id}
          aria-labelledby={`review-seller-${group.seller_id}`}
          className="overflow-hidden rounded-3xl bg-paper shadow-card ring-1 ring-line"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mist/60 px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={group.seller_name} size="sm" shape="square" />
              <div className="min-w-0">
                <p className="text-xs text-ink-muted">
                  Order request {i + 1}
                  {total > 1 && ` of ${total}`}
                </p>
                <h3
                  id={`review-seller-${group.seller_id}`}
                  className="font-semibold text-forest [overflow-wrap:anywhere]"
                >
                  {group.seller_name}
                </h3>
              </div>
            </div>
            <p className="shrink-0 text-right text-sm text-ink-muted">
              Subtotal{' '}
              <span className="font-semibold text-forest tabular-nums">
                {group.subtotal === null ? 'Price on request' : formatPrice(group.subtotal)}
              </span>
            </p>
          </div>
          <ul className="divide-y divide-line px-5">
            {group.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <Photo
                  src={item.product_image}
                  alt=""
                  radius="rounded-xl"
                  className="size-14 shrink-0"
                  fallback={<PatternArt seed={`product-${item.product_id}`} />}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-forest [overflow-wrap:anywhere]">
                    {item.product_name}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-muted tabular-nums">
                    {formatQuantity(item.quantity)} {item.unit}
                    {item.unit_price !== null && ` × ${formatPrice(item.unit_price)}`}
                  </p>
                </div>
                <p className="shrink-0 text-right text-sm font-semibold text-forest tabular-nums">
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
