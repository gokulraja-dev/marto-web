import { useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { BackLink } from '@/components/ui/back-link'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { Photo } from '@/components/ui/photo'
import { SectionHeading } from '@/components/ui/section-heading'
import { cn } from '@/lib/cn'
import { isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { ProductCard, type ProductSummary } from '@/features/products'
import { useSellerStorefront } from '../api/discovery'
import type { StorefrontProduct } from '../types'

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

function Skeleton() {
  return (
    <div aria-hidden className="space-y-10">
      <div className="flex gap-6">
        <div className="size-28 animate-pulse rounded-lg bg-sage" />
        <div className="flex-1 space-y-3">
          <div className="h-10 w-1/2 animate-pulse rounded-lg bg-sage" />
          <div className="h-4 w-1/4 animate-pulse rounded-lg bg-sage" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-2xl bg-sage" />
        ))}
      </div>
    </div>
  )
}

export function SellerStorefrontPage() {
  const { slug } = useParams()
  const { data: s, isPending, isError, error, refetch } = useSellerStorefront(slug)
  useDocumentTitle(s?.business_name)

  const images = [...(s?.images ?? [])].sort((a, b) => a.display_order - b.display_order)
  const products = s?.products ?? []
  const categories = s?.categories ?? []
  const place = [s?.city, s?.state, s?.country].filter(Boolean).join(', ')

  return (
    <Container className="pt-8 sm:pt-10">
      <BackLink />

      <div className="mt-8">
        {isError && isNotFound(error) ? (
          <EmptyState title="Storefront not found">
            This seller doesn’t exist or is no longer active.
          </EmptyState>
        ) : isError ? (
          <EmptyState title="Couldn’t load this storefront" alert>
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        ) : isPending ? (
          <Skeleton />
        ) : (
          <>
            <motion.header
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-8 rounded-[2rem] border border-line bg-white p-6 shadow-card sm:p-10 lg:grid-cols-12 lg:gap-16"
            >
              <div className="flex gap-5 sm:gap-8 lg:col-span-8">
                <Photo
                  src={s.logo_url}
                  alt={`${s.business_name} logo`}
                  className="size-24 shrink-0 rounded-2xl border border-line shadow-card sm:size-36"
                  fallback={
                    <span className="text-4xl font-semibold text-forest/40">
                      {s.business_name.charAt(0).toUpperCase()}
                    </span>
                  }
                />
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                    Seller storefront
                  </p>
                  <h1 className="mt-3 text-display font-semibold text-forest [overflow-wrap:anywhere]">
                    {s.business_name}
                  </h1>
                  {place && (
                    <p className="mt-3 font-mono text-xs uppercase tracking-widest text-ink-muted">
                      {place}
                    </p>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4 lg:pt-6">
                {s.description && (
                  <p className="max-w-prose text-lg leading-relaxed text-ink-muted">
                    {s.description}
                  </p>
                )}
                <dl className="mt-6 flex gap-3 border-t border-line pt-5">
                  <div className="surface-muted px-5 py-3">
                    <dt className="text-sm text-ink-muted">Products</dt>
                    <dd className="font-mono text-2xl font-medium text-forest">
                      {products.length}
                    </dd>
                  </div>
                  <div className="surface-muted px-5 py-3">
                    <dt className="text-sm text-ink-muted">Categories</dt>
                    <dd className="font-mono text-2xl font-medium text-forest">
                      {categories.length}
                    </dd>
                  </div>
                </dl>
              </div>
            </motion.header>

            {categories.length > 0 && (
              <ul aria-label="Categories sold" className="mt-10 flex flex-wrap gap-2">
                {categories.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-full bg-sage px-3.5 py-1.5 text-sm text-forest"
                    title={c.description ?? undefined}
                  >
                    {c.name}
                  </li>
                ))}
              </ul>
            )}

            {images.length > 0 && (
              <section aria-labelledby="gallery-title" className="mt-20 sm:mt-24">
                <SectionHeading id="gallery-title" eyebrow="Gallery" title="Inside the business" />
                <ul className="mt-10 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:gap-4 md:grid-cols-3">
                  {images.map((img, i) => (
                    <li key={img.id} className={cn(i === 0 && 'col-span-2 md:row-span-2')}>
                      <figure className="group relative h-full">
                        <Photo
                          src={img.image_url}
                          alt={img.caption || `${s.business_name} photo ${i + 1}`}
                          className="size-full rounded-2xl"
                        />
                        {img.caption && (
                          <figcaption className="absolute inset-x-2 bottom-2 rounded-xl bg-forest/85 px-3 py-2 text-xs text-ivory backdrop-blur-sm">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="catalogue-title" className="mt-20 sm:mt-24">
              <SectionHeading id="catalogue-title" eyebrow="Catalogue" title="Products">
                <p className="font-mono text-sm text-ink-muted">
                  {products.length} {products.length === 1 ? 'product' : 'products'}
                </p>
              </SectionHeading>
              <div className="mt-10">
                {products.length === 0 ? (
                  <EmptyState title="No products listed yet">
                    Check back soon — this seller hasn’t published any products.
                  </EmptyState>
                ) : (
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 sm:gap-y-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 3xl:grid-cols-6 lg:gap-x-6">
                    {products.map((p) => (
                      <li key={p.id}>
                        <ProductCard product={toCardProduct(p)} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </Container>
  )
}
