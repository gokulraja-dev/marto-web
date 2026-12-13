import { Link, useLocation } from 'react-router-dom'
import { Photo } from '@/components/ui/photo'
import { formatPrice, formatQuantity } from '@/lib/format'
import type { FromState } from '@/lib/use-back-link'
import type { ProductSummary } from '../types'

interface Props {
  product: ProductSummary
  /** When provided (and the product has the data), category / seller names become buttons. */
  onCategoryClick?: (categoryId: number) => void
  onSellerClick?: (sellerId: number) => void
}

const linkLike =
  'relative z-10 rounded-sm text-left transition-colors hover:text-forest hover:underline underline-offset-4'

/** The whole card opens the product page; category/seller buttons sit above that link. */
export function ProductCard({ product: p, onCategoryClick, onSellerClick }: Props) {
  const location = useLocation()
  const state: FromState = { from: location.pathname + location.search }

  return (
    <article className="group relative flex flex-col">
      <Photo src={p.primary_image} alt="" className="aspect-[4/5]" />

      <div className="mt-4 flex flex-1 flex-col">
        {p.category_name &&
          (onCategoryClick && p.category_id !== undefined ? (
            <button
              type="button"
              onClick={() => onCategoryClick(p.category_id!)}
              className={`${linkLike} self-start font-mono text-[11px] uppercase tracking-widest text-ink-muted`}
            >
              {p.category_name}
            </button>
          ) : (
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              {p.category_name}
            </p>
          ))}

        <h3 className="mt-1.5 text-lg font-medium leading-snug text-forest">
          <Link
            to={`/products/${p.id}`}
            state={state}
            className="rounded-sm after:absolute after:inset-0 after:content-['']"
          >
            {p.name}
          </Link>
        </h3>

        {p.seller_name && (
          <p className="mt-1 text-sm text-ink-muted">
            by{' '}
            {onSellerClick && p.seller_id !== undefined ? (
              <button
                type="button"
                onClick={() => onSellerClick(p.seller_id!)}
                className={linkLike}
              >
                {p.seller_name}
              </button>
            ) : (
              p.seller_name
            )}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-line pt-3">
          {p.price === null ? (
            <span className="text-sm font-medium text-forest">Price on request</span>
          ) : (
            <span className="whitespace-nowrap font-mono text-base font-medium text-forest">
              {formatPrice(p.price)}
              {p.unit && <span className="text-xs text-ink-muted"> / {p.unit}</span>}
            </span>
          )}
          <span className="font-mono text-[11px] text-ink-muted">
            Min {formatQuantity(p.minimum_order_quantity)}
            {p.unit ? ` ${p.unit}` : ''}
          </span>
        </div>
      </div>
    </article>
  )
}
