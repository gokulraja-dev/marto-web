import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Container } from '@/components/ui/container'
import { Photo } from '@/components/ui/photo'
import { Skeleton } from '@/components/ui/skeleton'
import { useDiscoveryProducts, type Product } from '@/features/products'
import { cn } from '@/lib/cn'
import { useDomains, useSellers } from '../api/discovery'
import { SearchForm } from './search-form'

interface Props {
  search?: string
  onSearch: (term: string) => void
  onPickDomain: (domainId: number) => void
}

const ease = [0.22, 1, 0.36, 1] as const

/** One collage tile: a real product photo (linked) or original artwork when there is none. */
function Tile({
  product,
  seed,
  className,
}: {
  product?: Product
  seed: string
  className?: string
}) {
  const frame = cn(
    'block overflow-hidden rounded-[1.75rem] shadow-lift ring-1 ring-black/5',
    className,
  )
  if (!product) {
    return (
      <div aria-hidden className={frame}>
        <PatternArt seed={seed} />
      </div>
    )
  }
  return (
    <Link to={`/products/${product.id}`} aria-label={product.name} className={cn(frame, 'group')}>
      <Photo
        src={product.primary_image}
        alt=""
        radius="rounded-none"
        className="size-full"
        fallback={<PatternArt seed={seed} />}
      />
    </Link>
  )
}

/** Homepage hero: editorial headline and search beside a collage of the newest products. */
export function Hero({ search, onSearch, onPickDomain }: Props) {
  const domains = useDomains()
  const sellers = useSellers()
  // Newest products: marketplace total + photos for the collage. Never padded with fake items.
  const latest = useDiscoveryProducts({ limit: 12 })
  const withPhotos = (latest.data?.items ?? []).filter((p) => p.primary_image)
  const pick = (i: number) => withPhotos[i]
  const newest = latest.data?.items[0]

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden
        className="bg-dots absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_60%)]"
      />
      <Container className="relative grid items-center gap-12 pt-10 pb-16 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:pt-16 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="min-w-0 lg:col-span-6 xl:col-span-6"
        >
          <p className="inline-flex items-center gap-2 rounded-full bg-paper px-3 py-1.5 text-xs font-medium text-forest shadow-card ring-1 ring-line">
            <span aria-hidden className="size-1.5 rounded-full bg-success" />
            {sellers.data
              ? `${sellers.data.length} independent ${sellers.data.length === 1 ? 'seller' : 'sellers'} on Marto`
              : 'Independent sellers on Marto'}
          </p>
          <h1 id="hero-title" className="mt-7 text-hero font-semibold text-forest">
            Meet the{' '}
            <span className="relative whitespace-nowrap">
              people
              <svg
                aria-hidden
                viewBox="0 0 220 24"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-[0.28em] w-full text-lime"
              >
                <path
                  d="M3 17C55 6 150 3 217 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
              </svg>
            </span>{' '}
            behind what you buy.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-muted">
            Discover products from independent sellers, place an order request, and agree payment
            and delivery directly with the person who makes it happen.
          </p>
          <div className="mt-9 max-w-xl">
            <SearchForm key={search ?? ''} defaultValue={search} onSearch={onSearch} />
          </div>
          {domains.data && domains.data.length > 0 && (
            <div className="mt-6 flex max-w-xl flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-ink-muted">Popular domains</span>
              {domains.data.slice(0, 4).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onPickDomain(d.id)}
                  className="rounded-full bg-paper px-3.5 py-1.5 text-sm font-medium text-forest ring-1 ring-line transition hover:bg-forest hover:text-ivory hover:ring-forest"
                >
                  {d.name}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
          className="relative lg:col-span-6"
          aria-label="Newest products on Marto"
          role="region"
        >
          <div
            aria-hidden
            className="absolute -top-10 -right-16 size-72 rounded-full bg-lime/40 blur-3xl"
          />
          {latest.isPending ? (
            <Skeleton className="aspect-[5/4] rounded-[2rem]" />
          ) : (
            <div className="relative grid grid-cols-6 grid-rows-6 gap-3 sm:gap-4 aspect-[5/4]">
              {/* Staggered 2×2: tall/short on the left, short/tall on the right. */}
              <Tile product={pick(0)} seed="hero-a" className="col-span-3 row-span-4" />
              <Tile product={pick(1)} seed="hero-b" className="col-span-3 row-span-2" />
              <Tile product={pick(2)} seed="hero-c" className="col-span-3 row-span-4" />
              <Tile product={pick(3)} seed="hero-d" className="col-span-3 row-span-2" />
            </div>
          )}

          {latest.data && (
            <div className="absolute -bottom-6 left-4 flex items-center gap-4 rounded-2xl bg-forest px-5 py-4 text-ivory shadow-overlay sm:left-8">
              <div>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {latest.data.total}
                </p>
                <p className="text-xs text-ivory/70">products listed</p>
              </div>
              {domains.data && (
                <div className="border-l border-ivory/15 pl-4">
                  <p className="text-3xl font-semibold tracking-tight tabular-nums">
                    {domains.data.length}
                  </p>
                  <p className="text-xs text-ivory/70">domains</p>
                </div>
              )}
            </div>
          )}
          {newest && (
            <Link
              to={`/products/${newest.id}`}
              className="absolute top-4 -right-2 hidden max-w-[15rem] rounded-2xl bg-paper/95 p-3 pr-4 shadow-pop ring-1 ring-line backdrop-blur sm:block lg:-right-4"
            >
              <span className="eyebrow text-[10px]">Just listed</span>
              <span className="mt-1 block truncate text-sm font-medium text-forest">
                {newest.name}
              </span>
              <span className="block truncate text-xs text-ink-muted">by {newest.seller_name}</span>
            </Link>
          )}
        </motion.div>
      </Container>
    </section>
  )
}
