import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, MapPin, Package } from 'lucide-react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Avatar } from '@/components/ui/avatar'
import { Container } from '@/components/ui/container'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import type { FromState } from '@/lib/use-back-link'
import { useSellers } from '../api/discovery'
import type { Seller } from '../types'

interface Props {
  selectedId?: number
  onSelect: (sellerId: number | undefined) => void
}

function SellerCard({
  seller,
  selected,
  onSelect,
}: {
  seller: Seller
  selected: boolean
  onSelect: () => void
}) {
  const { pathname, search } = useLocation()
  const state: FromState = { from: pathname + search }
  const place = [seller.city, seller.state].filter(Boolean).join(', ')
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-3xl bg-paper text-charcoal shadow-lift transition duration-300 ease-out-soft hover:-translate-y-1',
        selected && 'ring-4 ring-lime',
      )}
    >
      <div className="relative h-28">
        <PatternArt seed={seller.slug} className="opacity-90" />
        <div className="absolute -bottom-8 left-5 rounded-2xl ring-4 ring-paper">
          <Avatar name={seller.business_name} src={seller.logo_url} size="xl" shape="square" />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-5 pt-11 pb-5">
        <h3 className="text-lg font-semibold text-forest">
          <Link
            to={`/sellers/${seller.slug}`}
            state={state}
            className="rounded-sm after:absolute after:inset-0 after:content-['']"
          >
            {seller.business_name}
          </Link>
        </h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
          {place && (
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden className="size-3.5" /> {place}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Package aria-hidden className="size-3.5" /> {seller.product_count}{' '}
            {seller.product_count === 1 ? 'product' : 'products'}
          </span>
        </p>
        {seller.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-muted">
            {seller.description}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <button
            type="button"
            onClick={onSelect}
            aria-pressed={selected}
            className="relative z-10 rounded-full bg-sage px-3.5 py-1.5 text-sm font-medium text-forest transition hover:bg-sage-200"
          >
            {selected ? 'Showing their products' : 'Filter their products'}
          </button>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-forest">
            Visit store{' '}
            <ArrowUpRight
              aria-hidden
              className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>
      </div>
    </article>
  )
}

/** Seller spotlight on a forest band: every public seller, linking to their storefront. */
export function SellerSection({ selectedId, onSelect }: Props) {
  const sellers = useSellers()
  if (sellers.isError || (sellers.isSuccess && sellers.data.length === 0)) return null

  return (
    <section id="sellers" aria-labelledby="sellers-title" className="scroll-mt-32 px-3 sm:px-4">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-forest py-16 text-ivory sm:py-24">
        <svg
          aria-hidden
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -bottom-48 -left-40 size-[36rem] text-forest-600/50"
        >
          {[90, 140, 190].map((r) => (
            <circle
              key={r}
              cx="200"
              cy="200"
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          ))}
        </svg>
        <Container className="relative">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2.5 font-mono text-eyebrow tracking-[0.14em] text-lime uppercase">
                <span aria-hidden className="h-1.5 w-5 rounded-full bg-lime" /> The sellers
              </p>
              <h2 id="sellers-title" className="mt-3 max-w-2xl text-headline font-semibold">
                Real businesses. Real people you can message.
              </h2>
            </div>
            {sellers.data && (
              <p className="text-sm text-ivory/70">
                {sellers.data.length} {sellers.data.length === 1 ? 'seller' : 'sellers'} with
                products on sale
              </p>
            )}
          </div>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {sellers.isPending
              ? Array.from({ length: 3 }, (_, i) => (
                  <li key={i}>
                    <Skeleton className="h-72 rounded-3xl opacity-20" />
                  </li>
                ))
              : sellers.data.map((s) => (
                  <li key={s.id}>
                    <SellerCard
                      seller={s}
                      selected={s.id === selectedId}
                      onSelect={() => onSelect(s.id === selectedId ? undefined : s.id)}
                    />
                  </li>
                ))}
          </ul>
        </Container>
      </div>
    </section>
  )
}
