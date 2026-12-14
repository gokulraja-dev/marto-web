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
  'relative z-10 rounded-md text-left transition-colors hover:text-forest hover:underline underline-offset-4'

/** The whole card opens the product page; category/seller buttons sit above that link. */
export function ProductCard({ product: p, onCategoryClick, onSellerClick }: Props) {
  const location = useLocation()
  const state: FromState = { from: location.pathname + location.search }

  return (
    <article className="surface-interactive group relative flex h-full flex-col overflow-hidden">
      <Photo src={p.primary_image} alt="" className="aspect-square rounded-none" />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {p.category_name &&
          (onCategoryClick && p.category_id !== undefined ? (
            <button
              type="button"
              onClick={() => onCategoryClick(p.category_id!)}
              className={`${linkLike} self-start rounded-full bg-sage px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-forest`}
            >
              {p.category_name}
            </button>
          ) : (
            <p className="self-start rounded-full bg-sage px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-forest">
              {p.category_name}
            </p>
          ))}

        <h3 className="mt-3 text-lg font-semibold leading-snug text-forest">
          <Link
            to={`/products/${p.id}`}
            state={state}
            className="rounded-md after:absolute after:inset-0 after:rounded-2xl after:content-['']"
          >
            {p.name}
          </Link>
        </h3>

        {p.seller_name && (
          <p className="mt-1 pb-4 text-sm text-ink-muted">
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

        <div className="mt-auto border-t border-line/80 pt-4">
          {p.price === null ? (
            <span className="text-sm font-medium text-forest">Price on request</span>
          ) : (
            <span className="block whitespace-nowrap font-mono text-lg font-semibold text-forest">
              {formatPrice(p.price)}
              {p.unit && <span className="text-xs font-normal text-ink-muted"> / {p.unit}</span>}
            </span>
          )}
          <span className="mt-0.5 block font-mono text-[11px] text-ink-muted">
            Min order {formatQuantity(p.minimum_order_quantity)}
            {p.unit ? ` ${p.unit}` : ''}
          </span>
        </div>
      </div>
    </article>
  )
}
