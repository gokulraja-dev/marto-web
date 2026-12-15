import { SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Pagination } from '@/components/ui/pagination'
import { SectionHeading } from '@/components/ui/section-heading'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import {
  ProductCard,
  ProductGrid,
  ProductGridSkeleton,
  useDiscoveryProducts,
} from '@/features/products'
import { useCategories, useDomains, useSellers } from '../api/discovery'
import { storefrontHref, type StorefrontFilters } from '../use-storefront-filters'
import { PriceFilter } from './price-filter'

const PAGE_SIZE = 20

interface Props {
  filters: StorefrontFilters
  isFiltered: boolean
  onChange: (patch: Partial<StorefrontFilters>) => void
  onClear: () => void
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove filter: ${label}`}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-forest pr-2 pl-3.5 text-sm font-medium text-ivory transition hover:bg-forest-700"
    >
      {label}
      <X aria-hidden className="size-3.5 text-lime" />
    </button>
  )
}

const selectCls =
  'field h-11 min-w-0 cursor-pointer appearance-none bg-[length:1rem] bg-[right_0.75rem_center] bg-no-repeat pr-9 pl-3.5 text-sm'
// Inline chevron for native selects (keeps the native control for keyboard/mobile).
const chevron = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235b635e' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
}

/** The catalogue: filters (all backed by GET /discovery/products params), results and paging. */
export function ProductSection({ filters, isFiltered, onChange, onClear }: Props) {
  const page = filters.page ?? 1
  const products = useDiscoveryProducts({ ...filters, page, limit: PAGE_SIZE })
  const domains = useDomains()
  const categories = useCategories()
  const sellers = useSellers()

  const domainName = domains.data?.find((d) => d.id === filters.domainId)?.name
  const categoryName = categories.data?.find((c) => c.id === filters.categoryId)?.name
  const sellerName = sellers.data?.find((s) => s.id === filters.sellerId)?.business_name
  // Categories are offered once a domain is chosen (names repeat across sellers otherwise).
  const domainCategories = filters.domainId
    ? (categories.data ?? []).filter((c) => c.domain_id === filters.domainId)
    : []
  const priceLabel =
    filters.minPrice !== undefined && filters.maxPrice !== undefined
      ? `${formatPrice(filters.minPrice)} – ${formatPrice(filters.maxPrice)}`
      : filters.minPrice !== undefined
        ? `From ${formatPrice(filters.minPrice)}`
        : filters.maxPrice !== undefined
          ? `Up to ${formatPrice(filters.maxPrice)}`
          : undefined

  const { data, isPending, isError, isPlaceholderData, refetch, isFetching } = products
  const outOfRange = data && data.total > 0 && page > data.total_pages

  return (
    <section id="products" aria-labelledby="products-title" className="scroll-mt-32 py-16 sm:py-24">
      <Container>
        <SectionHeading
          id="products-title"
          eyebrow={isFiltered ? 'Search results' : 'Just in'}
          title={
            filters.search
              ? `Results for “${filters.search}”`
              : domainName
                ? domainName
                : isFiltered
                  ? 'Matching products'
                  : 'Latest arrivals'
          }
        >
          {data && (
            <p className="text-sm text-ink-muted" aria-live="polite">
              {data.total === 0
                ? 'No products'
                : `${data.total} ${data.total === 1 ? 'product' : 'products'}${
                    data.total_pages > 1
                      ? ` · page ${Math.min(page, data.total_pages)} of ${data.total_pages}`
                      : ''
                  }`}
            </p>
          )}
        </SectionHeading>

        <div className="mt-8 flex flex-col gap-3 rounded-3xl bg-paper p-3 shadow-card ring-1 ring-line sm:p-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-2 pr-2 pl-1 text-sm font-medium text-forest sm:flex">
              <SlidersHorizontal aria-hidden className="size-4" /> Filter
            </span>
            <label className="sr-only" htmlFor="filter-domain">
              Domain
            </label>
            <select
              id="filter-domain"
              value={filters.domainId ?? ''}
              onChange={(e) =>
                onChange({ domainId: e.target.value ? Number(e.target.value) : undefined })
              }
              className={cn(selectCls, 'w-full sm:w-48')}
              style={chevron}
            >
              <option value="">All domains</option>
              {domains.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="filter-seller">
              Seller
            </label>
            <select
              id="filter-seller"
              value={filters.sellerId ?? ''}
              onChange={(e) =>
                onChange({ sellerId: e.target.value ? Number(e.target.value) : undefined })
              }
              className={cn(selectCls, 'w-full sm:w-48')}
              style={chevron}
            >
              <option value="">All sellers</option>
              {sellers.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.business_name}
                </option>
              ))}
            </select>
          </div>
          <PriceFilter
            min={filters.minPrice}
            max={filters.maxPrice}
            onApply={(minPrice, maxPrice) => onChange({ minPrice, maxPrice })}
          />
        </div>

        {domainCategories.length > 0 && (
          <div
            role="group"
            aria-label="Categories"
            className="scrollbar-none -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 py-1"
          >
            {domainCategories.map((c) => {
              const on = c.id === filters.categoryId
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange({ categoryId: on ? undefined : c.id })}
                  title={`${c.name} · ${c.seller_name}`}
                  className={cn(
                    'shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap ring-1 transition',
                    on
                      ? 'bg-forest text-ivory ring-forest'
                      : 'bg-paper text-charcoal ring-line hover:ring-forest/40',
                  )}
                >
                  {c.name}
                  <span className={cn('ml-1.5 text-xs', on ? 'text-ivory/70' : 'text-ink-muted')}>
                    {c.seller_name}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {isFiltered && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {filters.search && (
              <Chip
                label={`“${filters.search}”`}
                onRemove={() => onChange({ search: undefined })}
              />
            )}
            {filters.domainId && (
              <Chip
                label={domainName ?? 'Domain'}
                onRemove={() => onChange({ domainId: undefined })}
              />
            )}
            {filters.categoryId && (
              <Chip
                label={categoryName ?? 'Category'}
                onRemove={() => onChange({ categoryId: undefined })}
              />
            )}
            {filters.sellerId && (
              <Chip
                label={sellerName ?? 'Seller'}
                onRemove={() => onChange({ sellerId: undefined })}
              />
            )}
            {priceLabel && (
              <Chip
                label={priceLabel}
                onRemove={() => onChange({ minPrice: undefined, maxPrice: undefined })}
              />
            )}
            <button
              type="button"
              onClick={onClear}
              className="ml-1 rounded-md px-1 text-sm text-ink-muted underline underline-offset-4 hover:text-forest"
            >
              Clear all
            </button>
          </div>
        )}

        <div
          className={cn('mt-10 transition-opacity duration-200', isPlaceholderData && 'opacity-50')}
        >
          {isError ? (
            <ErrorState
              title="Couldn’t load products"
              onRetry={() => refetch()}
              retrying={isFetching}
            />
          ) : isPending ? (
            <ProductGridSkeleton />
          ) : outOfRange ? (
            <EmptyState
              illustration="search"
              title="That page doesn’t exist"
              action={<Button onClick={() => onChange({ page: undefined })}>Back to page 1</Button>}
            >
              There are {data.total_pages} pages of results.
            </EmptyState>
          ) : data.items.length === 0 ? (
            <EmptyState
              illustration="search"
              title={isFiltered ? 'No products match these filters' : 'No products yet'}
              action={
                isFiltered && (
                  <Button variant="outline" onClick={onClear}>
                    Clear filters
                  </Button>
                )
              }
            >
              {isFiltered
                ? 'Try a different search term, domain or price range.'
                : 'Sellers haven’t listed anything yet. Check back soon.'}
            </EmptyState>
          ) : (
            <>
              <ProductGrid>
                {data.items.map((p) => (
                  <li key={p.id}>
                    <ProductCard
                      product={p}
                      onCategoryClick={(id) => onChange({ domainId: p.domain_id, categoryId: id })}
                      onSellerClick={(id) => onChange({ sellerId: id })}
                    />
                  </li>
                ))}
              </ProductGrid>
              <Pagination
                className="mt-14"
                page={page}
                totalPages={data.total_pages}
                hrefFor={(n) => storefrontHref({ ...filters, page: n })}
              />
            </>
          )}
        </div>
      </Container>
    </section>
  )
}
