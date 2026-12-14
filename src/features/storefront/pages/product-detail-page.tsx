import { Link, useLocation, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { BackLink } from '@/components/ui/back-link'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { Photo } from '@/components/ui/photo'
import { SectionHeading } from '@/components/ui/section-heading'
import { isNotFound } from '@/lib/errors'
import { formatPrice, formatQuantity } from '@/lib/format'
import { useDocumentTitle } from '@/lib/use-document-title'
import type { FromState } from '@/lib/use-back-link'
import { AddToCart } from '@/features/cart'
import { ProductCard, useDiscoveryProduct, useDiscoveryProducts } from '@/features/products'
import { useSellers } from '../api/discovery'
import { ProductGallery } from '../components/product-gallery'

function Spec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="surface-muted px-4 py-3">
      <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{label}</dt>
      <dd className="mt-1 font-mono text-sm font-medium text-forest">{children}</dd>
    </div>
  )
}

function SellerPanel({ sellerId, sellerName }: { sellerId: number; sellerName: string }) {
  const { data } = useSellers()
  const seller = data?.find((s) => s.id === sellerId)
  const location = useLocation()
  const state: FromState = { from: location.pathname + location.search }
  const place = [seller?.city, seller?.state].filter(Boolean).join(', ')

  return (
    <aside aria-label="Seller" className="mt-6 rounded-2xl border border-forest/15 bg-sage/60 p-5">
      <p className="font-mono text-[11px] uppercase tracking-widest text-forest/70">Sold by</p>
      <div className="mt-4 flex gap-4">
        <Photo
          src={seller?.logo_url}
          alt=""
          className="size-16 shrink-0 rounded-xl bg-white"
          fallback={
            <span className="text-xl font-semibold text-forest/40">
              {sellerName.charAt(0).toUpperCase()}
            </span>
          }
        />
        <div className="min-w-0">
          <p className="text-lg font-semibold text-forest">{sellerName}</p>
          {place && (
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              {place}
            </p>
          )}
          {seller?.description && (
            <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{seller.description}</p>
          )}
        </div>
      </div>
      {seller && (
        <Link
          to={`/sellers/${seller.slug}`}
          state={state}
          className={`${buttonStyles({ variant: 'outline', size: 'sm' })} mt-5`}
        >
          Visit storefront <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      )}
    </aside>
  )
}

function MoreFromSeller({
  sellerId,
  sellerName,
  currentId,
}: {
  sellerId: number
  sellerName: string
  currentId: number
}) {
  const { data } = useDiscoveryProducts({ sellerId, limit: 5 })
  const others = data?.items.filter((p) => p.id !== currentId).slice(0, 4) ?? []
  if (others.length === 0) return null

  return (
    <section aria-labelledby="more-title" className="mt-24 sm:mt-32">
      <SectionHeading id="more-title" eyebrow="Same seller" title={`More from ${sellerName}`} />
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 sm:gap-y-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 3xl:grid-cols-6 lg:gap-x-6">
        {others.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Skeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16" aria-hidden>
      <div className="aspect-square animate-pulse rounded-2xl bg-sage lg:col-span-6" />
      <div className="space-y-4 lg:col-span-6">
        <div className="h-4 w-1/3 animate-pulse rounded-lg bg-sage" />
        <div className="h-12 w-3/4 animate-pulse rounded-lg bg-sage" />
        <div className="h-8 w-1/4 animate-pulse rounded-lg bg-sage" />
        <div className="h-32 animate-pulse rounded-lg bg-sage" />
      </div>
    </div>
  )
}

export function ProductDetailPage() {
  const { productId } = useParams()
  const id = /^\d+$/.test(productId ?? '') ? Number(productId) : undefined
  const { data: p, isPending, isError, error, refetch } = useDiscoveryProduct(id)
  useDocumentTitle(p?.name)

  const missing = id === undefined || (isError && isNotFound(error))
  const homeFilter = (key: string, value: number) => `/?${key}=${value}`

  return (
    <Container className="pt-8 sm:pt-10">
      <BackLink />

      <div className="mt-8">
        {missing ? (
          <EmptyState title="Product not found">
            It may have been removed or is no longer available.
          </EmptyState>
        ) : isError ? (
          <EmptyState title="Couldn’t load this product" alert>
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        ) : isPending ? (
          <Skeleton />
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-10 lg:grid-cols-12 lg:gap-16"
            >
              <div className="lg:col-span-6">
                <ProductGallery images={p.images ?? []} productName={p.name} />
              </div>

              <div className="lg:col-span-6">
                <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-widest">
                  <Link
                    to={homeFilter('domain', p.domain_id)}
                    className="rounded-full bg-sage px-3 py-1 text-forest transition-colors hover:bg-lime"
                  >
                    {p.domain_name}
                  </Link>
                  <span aria-hidden className="text-ink-muted">
                    /
                  </span>
                  <Link
                    to={`/?domain=${p.domain_id}&category=${p.category_id}`}
                    className="rounded-full bg-sage px-3 py-1 text-forest transition-colors hover:bg-lime"
                  >
                    {p.category_name}
                  </Link>
                </p>

                <h1 className="mt-5 text-4xl font-semibold text-forest sm:text-5xl">{p.name}</h1>

                {p.description && (
                  <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink-muted">
                    {p.description}
                  </p>
                )}

                <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Spec label="Minimum order">
                    {formatQuantity(p.minimum_order_quantity)}
                    {p.unit ? ` ${p.unit}` : ''}
                  </Spec>
                  {p.unit && <Spec label="Sold per">{p.unit}</Spec>}
                  {p.available_stock !== null && (
                    <Spec label="Availability">
                      {p.available_stock > 0
                        ? `${formatQuantity(p.available_stock)}${p.unit ? ` ${p.unit}` : ''} in stock`
                        : 'Out of stock'}
                    </Spec>
                  )}
                </dl>

                <div className="surface mt-7 p-5 sm:p-6">
                  <p>
                    {p.price === null ? (
                      <span className="text-2xl font-semibold text-forest">Price on request</span>
                    ) : (
                      <span className="font-mono text-4xl font-semibold text-forest">
                        {formatPrice(p.price)}
                        {p.unit && (
                          <span className="text-base font-normal text-ink-muted"> / {p.unit}</span>
                        )}
                      </span>
                    )}
                  </p>
                  <div className="mt-6 border-t border-line pt-6">
                    <AddToCart product={p} />
                  </div>
                </div>

                <SellerPanel sellerId={p.seller_id} sellerName={p.seller_name} />

                <p className="mt-5 text-sm text-ink-muted">
                  Payment and delivery terms are agreed directly between you and the seller.
                </p>
              </div>
            </motion.div>

            <MoreFromSeller sellerId={p.seller_id} sellerName={p.seller_name} currentId={p.id} />
          </>
        )}
      </div>
    </Container>
  )
}
