import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Badge } from '@/components/ui/badge'
import { Photo } from '@/components/ui/photo'
import { cn } from '@/lib/cn'
import { formatPrice, formatQuantity } from '@/lib/format'
import type { FromState } from '@/lib/use-back-link'
import { stockInfo } from '../stock'
import type { ProductSummary } from '../types'

interface Props {
  product: ProductSummary
  /** When provided (and the product has the data), category / seller names become filters. */
  onCategoryClick?: (categoryId: number) => void
  onSellerClick?: (sellerId: number) => void
  /** Hide the seller line (e.g. inside that seller's own storefront). */
  hideSeller?: boolean
  className?: string
}

const filterLink =
  'relative z-10 rounded-sm text-left transition-colors hover:text-forest hover:underline underline-offset-4'

/**
 * Product tile: imagery leads, then name, seller, price/unit and minimum order. The whole tile
 * opens the product page; category and seller filters sit above that link.
 */
export function ProductCard({
  product: p,
  onCategoryClick,
  onSellerClick,
  hideSeller,
  className,
}: Props) {
  const location = useLocation()
  const state: FromState = { from: location.pathname + location.search }
  const stock = stockInfo(p.available_stock, p.minimum_order_quantity, p.unit)

  return (
    <article className={cn('group relative flex h-full flex-col', className)}>
      <div className="relative">
        <Photo
          src={p.primary_image}
          alt=""
          radius="rounded-2xl"
          className="aspect-[4/5] ring-1 ring-line/60 ring-inset"
          fallback={<PatternArt seed={`product-${p.id}-${p.name}`} />}
        />
        {/* Hover affordance */}
        <span
          aria-hidden
          className="absolute right-3 bottom-3 grid size-10 translate-y-2 place-items-center rounded-full bg-paper text-forest opacity-0 shadow-pop transition duration-300 ease-out-soft group-hover:translate-y-0 group-hover:opacity-100"
        >
          <ArrowUpRight className="size-5" />
        </span>
        {stock && stock.tone !== 'success' && (
          <Badge tone={stock.tone} size="sm" className="absolute top-3 left-3 shadow-card">
            {stock.label}
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-3.5">
        {p.category_name && (
          <p className="eyebrow truncate text-[10px]">
            {onCategoryClick && p.category_id !== undefined ? (
              <button
                type="button"
                onClick={() => onCategoryClick(p.category_id!)}
                className={filterLink}
              >
                {p.category_name}
              </button>
            ) : (
              p.category_name
            )}
          </p>
        )}
        <h3 className="mt-1.5 line-clamp-2 text-[15px] leading-snug font-medium text-charcoal sm:text-base">
          <Link
            to={`/products/${p.id}`}
            state={state}
            className="rounded-sm after:absolute after:inset-0 after:content-[''] group-hover:text-forest"
          >
            {p.name}
          </Link>
        </h3>
        {!hideSeller && p.seller_name && (
          <p className="mt-1 truncate text-sm text-ink-muted">
            {onSellerClick && p.seller_id !== undefined ? (
              <button
                type="button"
                onClick={() => onSellerClick(p.seller_id!)}
                className={filterLink}
              >
                {p.seller_name}
              </button>
            ) : (
              p.seller_name
            )}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            {p.price === null ? (
              <p className="text-sm font-semibold text-forest">Price on request</p>
            ) : (
              <p className="truncate text-lg font-semibold tracking-tight text-forest tabular-nums">
                {formatPrice(p.price)}
                {p.unit && (
                  <span className="ml-1 text-xs font-normal tracking-normal text-ink-muted">
                    / {p.unit}
                  </span>
                )}
              </p>
            )}
            <p className="text-xs text-ink-muted">
              Min. order {formatQuantity(p.minimum_order_quantity)}
              {p.unit ? ` ${p.unit}` : ''}
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}
