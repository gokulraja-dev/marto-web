import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { Container } from '@/components/ui/container'
import { SectionHeading } from '@/components/ui/section-heading'
import { cn } from '@/lib/cn'
import { ProductCard, useDiscoveryProducts } from '@/features/products'
import { useCategories, useDomains, useSellers } from '../api/discovery'
import type { StorefrontFilters } from '../use-storefront-filters'

const PAGE_SIZE = 12

interface Props {
  filters: StorefrontFilters
  isFiltered: boolean
  onChange: (patch: Partial<StorefrontFilters>) => void
  onClear: () => void
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove filter: ${label}`}
      className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3.5 py-1.5 text-sm font-medium text-forest transition-colors hover:bg-lime"
    >
      {label}
      <X aria-hidden className="size-3.5" />
    </button>
  )
}

export function ProductSection({ filters, isFiltered, onChange, onClear }: Props) {
  const products = useDiscoveryProducts({ ...filters, limit: PAGE_SIZE })
  const domains = useDomains()
  const categories = useCategories()
  const sellers = useSellers()

  const domainName = domains.data?.find((d) => d.id === filters.domainId)?.name
  const categoryName = categories.data?.find((c) => c.id === filters.categoryId)?.name
  const sellerName = sellers.data?.find((s) => s.id === filters.sellerId)?.business_name
  // Categories are only offered once a domain is chosen, keeping the list relevant.
  const domainCategories = filters.domainId
    ? (categories.data ?? []).filter((c) => c.domain_id === filters.domainId)
    : []

  const { data, isPending, isError, isPlaceholderData, refetch } = products

  return (
    <section id="products" aria-labelledby="products-title" className="mt-24 scroll-mt-28 sm:mt-32">
      <Container>
        <SectionHeading
          id="products-title"
          eyebrow={isFiltered ? 'Results' : 'Just in'}
          title={isFiltered ? 'Matching products' : 'Recently added'}
        >
          {data && (
            <p className="font-mono text-sm text-ink-muted" aria-live="polite">
              {data.items.length < data.total
                ? `Showing ${data.items.length} of ${data.total}`
                : `${data.total} ${data.total === 1 ? 'product' : 'products'}`}
            </p>
          )}
        </SectionHeading>

        {isFiltered && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {filters.search && (
              <FilterChip
                label={`“${filters.search}”`}
                onRemove={() => onChange({ search: undefined })}
              />
            )}
            {filters.domainId && (
              <FilterChip
                label={domainName ?? 'Domain'}
                onRemove={() => onChange({ domainId: undefined })}
              />
            )}
            {filters.categoryId && (
              <FilterChip
                label={categoryName ?? 'Category'}
                onRemove={() => onChange({ categoryId: undefined })}
              />
            )}
            {filters.sellerId && (
              <FilterChip
                label={sellerName ?? 'Seller'}
                onRemove={() => onChange({ sellerId: undefined })}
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

        {domainCategories.length > 0 && (
          <div role="group" aria-label="Categories" className="mt-6 flex flex-wrap gap-2">
            {domainCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === filters.categoryId}
                onClick={() =>
                  onChange({ categoryId: c.id === filters.categoryId ? undefined : c.id })
                }
                className={cn(
                  'border px-3 py-1.5 text-sm transition-colors',
                  c.id === filters.categoryId
                    ? 'border-forest bg-forest text-ivory'
                    : 'border-line hover:border-forest',
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        <div
          className={cn('mt-10 transition-opacity duration-200', isPlaceholderData && 'opacity-50')}
        >
          {isError ? (
            <p role="alert" className="text-ink-muted">
              Couldn’t load products.{' '}
              <button onClick={() => refetch()} className="font-medium text-forest underline">
                Try again
              </button>
            </p>
          ) : isPending ? (
            <ul
              className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 sm:gap-y-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 3xl:grid-cols-6"
              aria-hidden
            >
              {Array.from({ length: 4 }, (_, i) => (
                <li key={i}>
                  <div className="aspect-square animate-pulse rounded-2xl bg-sage" />
                  <div className="mt-4 h-4 w-2/3 animate-pulse rounded-lg bg-sage" />
                </li>
              ))}
            </ul>
          ) : data.items.length === 0 ? (
            <div className="border border-dashed border-line py-16 text-center">
              <p className="text-lg font-medium text-forest">No products match.</p>
              <button
                type="button"
                onClick={onClear}
                className="mt-2 text-sm text-ink-muted underline underline-offset-4 hover:text-forest"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 sm:gap-y-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 3xl:grid-cols-6 lg:gap-x-6">
              {data.items.map((p, i) => (
                <motion.li
                  key={p.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: (i % 4) * 0.05 }}
                >
                  <ProductCard
                    product={p}
                    onCategoryClick={(id) => onChange({ categoryId: id })}
                    onSellerClick={(id) => onChange({ sellerId: id })}
                  />
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  )
}
