import { useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ImageIcon, MapPin, MessagesSquare, Package, Store, Tags } from 'lucide-react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Avatar } from '@/components/ui/avatar'
import { BackLink } from '@/components/ui/back-link'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Pagination } from '@/components/ui/pagination'
import { Photo } from '@/components/ui/photo'
import { SearchField } from '@/components/ui/search-field'
import { SectionHeading } from '@/components/ui/section-heading'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import {
  ProductCard,
  ProductGrid,
  ProductGridSkeleton,
  useDiscoveryProducts,
  type ProductSummary,
} from '@/features/products'
import { useSellers, useSellerStorefront } from '../api/discovery'
import type { SellerStorefront, StorefrontProduct } from '../types'

const PAGE_SIZE = 24

// Storefront products carry an `images` array instead of `primary_image`.
function toCardProduct(p: StorefrontProduct): ProductSummary {
  const image = p.images?.find((i) => i.is_primary) ?? p.images?.[0]
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    unit: p.unit,
    minimum_order_quantity: p.minimum_order_quantity,
    primary_image: image?.image_url ?? null,
  }
}

function positiveInt(v: string | null) {
  return v && /^\d+$/.test(v) && Number(v) > 0 ? Number(v) : undefined
}

/** Shop filters in the URL (`?q=&category=&page=`) so a filtered catalogue can be shared. */
function useShopFilters() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q')?.trim() || undefined
  const category = positiveInt(params.get('category'))
  const page = positiveInt(params.get('page')) ?? 1

  function hrefFor(patch: { q?: string; category?: number; page?: number }) {
    const next = { q, category, page: undefined as number | undefined, ...patch }
    const sp = new URLSearchParams()
    if (next.q) sp.set('q', next.q)
    if (next.category) sp.set('category', String(next.category))
    if (next.page && next.page > 1) sp.set('page', String(next.page))
    const s = sp.toString()
    return `${s ? `?${s}` : '?'}#catalogue`
  }

  function update(patch: { q?: string; category?: number }) {
    const href = hrefFor(patch)
    setParams(new URLSearchParams(href.split('#')[0]), { preventScrollReset: true })
  }

  return { q, category, page, hrefFor, update }
}

function StoreHero({ s, productCount }: { s: SellerStorefront; productCount: number }) {
  const images = [...(s.images ?? [])].sort((a, b) => a.display_order - b.display_order)
  const banner = images[0]
  const place = [s.city, s.state, s.country].filter(Boolean).join(', ')
  const categories = s.categories ?? []

  return (
    <motion.header
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-[2rem] bg-paper shadow-card ring-1 ring-line"
    >
      <div className="relative h-44 sm:h-64 lg:h-80">
        <Photo
          src={banner?.image_url}
          alt={banner?.caption || ''}
          radius="rounded-none"
          className="size-full"
          fallback={<PatternArt seed={s.slug} scheme={0} />}
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-forest-950/55 via-transparent to-transparent"
        />
        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1 text-xs font-medium text-forest shadow-card backdrop-blur sm:top-6 sm:left-6">
          <Store aria-hidden className="size-3.5" /> Seller storefront
        </span>
      </div>

      <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="relative -mt-10 w-fit rounded-[1.4rem] bg-paper p-1.5 shadow-lift sm:-mt-16">
              <div className="sm:hidden">
                <Avatar name={s.business_name} src={s.logo_url} size="xl" shape="square" />
              </div>
              <div className="hidden sm:block">
                <Photo
                  src={s.logo_url}
                  alt={`${s.business_name} logo`}
                  radius="rounded-2xl"
                  className="size-28 bg-forest"
                  fallback={
                    <span className="text-3xl font-semibold text-lime">
                      {s.business_name
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((w) => w.charAt(0).toUpperCase())
                        .join('')}
                    </span>
                  }
                />
              </div>
            </div>
            <div className="min-w-0">
              <h1 className="text-display font-semibold text-forest [overflow-wrap:anywhere]">
                {s.business_name}
              </h1>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                {place && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin aria-hidden className="size-4 text-ink-subtle" /> {place}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Package aria-hidden className="size-4 text-ink-subtle" /> {productCount}{' '}
                  {productCount === 1 ? 'product' : 'products'}
                </span>
                {categories.length > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Tags aria-hidden className="size-4 text-ink-subtle" /> {categories.length}{' '}
                    {categories.length === 1 ? 'category' : 'categories'}
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 md:pb-1">
            <a href="#catalogue" className={buttonStyles({ size: 'md' })}>
              Shop the catalogue
            </a>
            {images.length > 0 && (
              <a href="#gallery" className={buttonStyles({ variant: 'outline', size: 'md' })}>
                <ImageIcon aria-hidden className="size-4" /> Gallery
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 border-t border-line pt-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="eyebrow">About the business</h2>
            <p className="mt-3 max-w-prose leading-relaxed whitespace-pre-line text-charcoal/85">
              {s.description || `${s.business_name} hasn’t written a description yet.`}
            </p>
          </div>
          <div className="rounded-2xl bg-mist p-4 lg:col-span-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-forest">
              <MessagesSquare aria-hidden className="size-4" /> Talking to this seller
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Place an order request and a conversation with {s.business_name} opens on that order.
              Payment and delivery are agreed there, directly with them.
            </p>
          </div>
        </div>
      </div>
    </motion.header>
  )
}

function Catalogue({ s }: { s: SellerStorefront }) {
  const { q, category, page, hrefFor, update } = useShopFilters()
  const [draft, setDraft] = useState(q ?? '')
  const sellers = useSellers()
  // The storefront response has no seller id; discovery sellers are matched by slug so the
  // catalogue can be searched and filtered server-side.
  const sellerId = sellers.data?.find((x) => x.slug === s.slug)?.id
  const resolved = sellers.isSuccess || sellers.isError
  const discovery = useDiscoveryProducts(
    { sellerId, categoryId: category, search: q, page, limit: PAGE_SIZE },
    { enabled: sellerId !== undefined },
  )

  const categories = s.categories ?? []
  const filtered = Boolean(q || category)

  // Fallback when the seller isn't in discovery: the storefront's own list, searched locally.
  const fallback = (s.products ?? [])
    .filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()))
    .map(toCardProduct)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    update({ q: draft.trim() || undefined })
  }

  let body: React.ReactNode
  if (!resolved || (sellerId !== undefined && discovery.isPending)) {
    body = <ProductGridSkeleton count={8} />
  } else if (sellerId !== undefined && discovery.isError) {
    body = (
      <ErrorState
        size="compact"
        title="Couldn’t load the catalogue"
        onRetry={() => discovery.refetch()}
        retrying={discovery.isFetching}
      />
    )
  } else {
    const items: ProductSummary[] =
      sellerId !== undefined ? (discovery.data?.items ?? []) : fallback
    const totalPages = sellerId !== undefined ? (discovery.data?.total_pages ?? 1) : 1
    body =
      items.length === 0 ? (
        <EmptyState
          size="compact"
          illustration={filtered ? 'search' : 'box'}
          title={filtered ? 'Nothing matches in this store' : 'No products listed yet'}
          action={
            filtered ? (
              <Link
                to={hrefFor({ q: undefined, category: undefined })}
                onClick={() => setDraft('')}
                className={buttonStyles({ variant: 'outline' })}
              >
                Show all products
              </Link>
            ) : undefined
          }
        >
          {filtered
            ? 'Try another search term or category.'
            : 'Check back soon — this seller hasn’t published any products.'}
        </EmptyState>
      ) : (
        <>
          <ProductGrid
            className={cn(discovery.isPlaceholderData && 'opacity-60 transition-opacity')}
          >
            {items.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} hideSeller />
              </li>
            ))}
          </ProductGrid>
          <Pagination
            className="mt-12"
            page={page}
            totalPages={totalPages}
            hrefFor={(n) => hrefFor({ page: n })}
          />
        </>
      )
  }

  const count =
    sellerId !== undefined ? discovery.data?.total : resolved ? fallback.length : undefined

  return (
    <section
      id="catalogue"
      aria-labelledby="catalogue-title"
      className="scroll-mt-36 pt-16 sm:pt-20"
    >
      <SectionHeading
        id="catalogue-title"
        eyebrow="Catalogue"
        title={q ? `Results for “${q}”` : 'Everything in store'}
      >
        {count !== undefined && (
          <p className="text-sm text-ink-muted">
            {count} {count === 1 ? 'product' : 'products'}
          </p>
        )}
      </SectionHeading>

      <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-paper p-3 shadow-card ring-1 ring-line sm:p-4 lg:flex-row lg:items-center">
        <form role="search" onSubmit={onSubmit} className="flex gap-2 lg:w-96 lg:shrink-0">
          <SearchField
            id="shop-search"
            label={`Search ${s.business_name}`}
            placeholder={`Search ${s.business_name}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onClear={() => {
              setDraft('')
              update({ q: undefined })
            }}
            className="min-w-0 flex-1"
          />
          <Button type="submit" variant="primary">
            Search
          </Button>
        </form>
        {sellerId !== undefined && categories.length > 0 && (
          <ul
            aria-label="Filter by category"
            className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5 lg:flex-wrap lg:overflow-visible"
          >
            <li className="shrink-0">
              <Link
                to={hrefFor({ category: undefined })}
                preventScrollReset
                aria-current={!category ? 'true' : undefined}
                className={chip(!category)}
              >
                All
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id} className="shrink-0">
                <Link
                  to={hrefFor({ category: c.id })}
                  preventScrollReset
                  aria-current={category === c.id ? 'true' : undefined}
                  title={c.description ?? undefined}
                  className={chip(category === c.id)}
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-10">{body}</div>
    </section>
  )
}

const chip = (active: boolean) =>
  cn(
    'inline-flex h-9 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors',
    active ? 'bg-forest text-ivory' : 'bg-mist text-forest hover:bg-sage',
  )

function Gallery({ s }: { s: SellerStorefront }) {
  const images = [...(s.images ?? [])].sort((a, b) => a.display_order - b.display_order)
  if (images.length === 0) return null
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-36 pt-20 sm:pt-28">
      <SectionHeading id="gallery-title" eyebrow="Gallery" title="Inside the business" />
      <ul className="mt-10 grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] sm:gap-4 md:grid-cols-4">
        {images.map((img, i) => (
          <li
            key={img.id}
            className={cn(i % 5 === 0 && 'col-span-2 row-span-2', i % 5 === 3 && 'md:col-span-2')}
          >
            <figure className="group relative h-full">
              <Photo
                src={img.image_url}
                alt={img.caption || `${s.business_name} photo ${i + 1}`}
                radius="rounded-3xl"
                className="size-full"
              />
              {img.caption && (
                <figcaption className="absolute inset-x-3 bottom-3 truncate rounded-xl bg-forest/85 px-3 py-2 text-xs text-ivory backdrop-blur-sm">
                  {img.caption}
                </figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}

function StoreSkeleton() {
  return (
    <div aria-hidden className="space-y-10">
      <Skeleton className="h-[26rem] rounded-[2rem]" />
      <ProductGridSkeleton count={8} />
    </div>
  )
}

export function SellerStorefrontPage() {
  const { slug } = useParams()
  const { data: s, isPending, isError, error, refetch, isFetching } = useSellerStorefront(slug)
  const sellers = useSellers()
  useDocumentTitle(s?.business_name)

  const productCount =
    sellers.data?.find((x) => x.slug === s?.slug)?.product_count ?? s?.products?.length ?? 0

  return (
    <Container className="pt-6 pb-8 sm:pt-8">
      <BackLink />
      <div className="mt-6">
        {isError && isNotFound(error) ? (
          <EmptyState
            title="Storefront not found"
            illustration="store"
            action={
              <Link to="/#sellers" className={buttonStyles({ variant: 'outline' })}>
                See all sellers
              </Link>
            }
          >
            This seller doesn’t exist or is no longer active.
          </EmptyState>
        ) : isError ? (
          <ErrorState
            title="Couldn’t load this storefront"
            onRetry={() => refetch()}
            retrying={isFetching}
          />
        ) : isPending ? (
          <StoreSkeleton />
        ) : (
          <>
            <StoreHero s={s} productCount={productCount} />
            <Catalogue s={s} />
            <Gallery s={s} />
          </>
        )}
      </div>
    </Container>
  )
}
