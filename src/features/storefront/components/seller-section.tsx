import { Link, useLocation } from 'react-router-dom'
import { Container } from '@/components/ui/container'
import { Photo } from '@/components/ui/photo'
import { SectionHeading } from '@/components/ui/section-heading'
import { cn } from '@/lib/cn'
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
  const route = useLocation()
  const place = [seller.city, seller.state].filter(Boolean).join(', ')
  return (
    <article
      className={cn(
        'group flex h-full gap-5 rounded-2xl border p-5 shadow-card transition duration-200 ease-out-soft hover:-translate-y-0.5 hover:shadow-lift',
        selected ? 'border-forest bg-sage/70 ring-1 ring-forest' : 'border-line bg-white',
      )}
    >
      <Photo
        src={seller.logo_url}
        alt={`${seller.business_name} logo`}
        className="size-20 shrink-0 rounded-xl sm:size-24"
        fallback={
          <span className="text-2xl font-semibold text-forest/40">
            {seller.business_name.charAt(0).toUpperCase()}
          </span>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-lg font-semibold text-forest">{seller.business_name}</h3>
        {place && (
          <p className="mt-0.5 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            {place}
          </p>
        )}
        {seller.description && (
          <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{seller.description}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-4">
          <span className="rounded-full bg-sage px-2.5 py-1 font-mono text-[11px] text-forest">
            {seller.product_count} {seller.product_count === 1 ? 'product' : 'products'}
          </span>
          <Link
            to={`/sellers/${seller.slug}`}
            state={{ from: route.pathname + route.search }}
            className="rounded-md text-sm font-medium text-forest underline decoration-lime decoration-2 underline-offset-4 hover:bg-lime"
          >
            Visit storefront
          </Link>
          <button
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            className="rounded-md text-sm text-ink-muted underline underline-offset-4 hover:text-forest"
          >
            {selected ? 'Showing in results' : 'Filter results'}
          </button>
        </div>
      </div>
    </article>
  )
}

export function SellerSection({ selectedId, onSelect }: Props) {
  const { data, isPending, isError, refetch } = useSellers()

  return (
    <section id="sellers" aria-labelledby="sellers-title" className="mt-24 scroll-mt-28 sm:mt-32">
      <Container>
        <SectionHeading id="sellers-title" eyebrow="Sellers" title="Know who you’re buying from" />

        {isError ? (
          <p role="alert" className="mt-10 text-ink-muted">
            Couldn’t load sellers.{' '}
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </p>
        ) : isPending ? (
          <div className="mt-10 h-36 max-w-xl animate-pulse rounded-2xl bg-sage" aria-hidden />
        ) : data.length === 0 ? (
          <p className="mt-10 text-ink-muted">No sellers have joined yet.</p>
        ) : (
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5">
            {data.map((s) => (
              <li key={s.id}>
                <SellerCard
                  seller={s}
                  selected={s.id === selectedId}
                  onSelect={() => onSelect(s.id === selectedId ? undefined : s.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
