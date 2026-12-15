import { Link, useLocation, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  ClipboardList,
  Handshake,
  MapPin,
  MessagesSquare,
  Package,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { BackLink } from '@/components/ui/back-link'
import { Badge } from '@/components/ui/badge'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { SectionHeading } from '@/components/ui/section-heading'
import { Skeleton } from '@/components/ui/skeleton'
import { isNotFound } from '@/lib/errors'
import { formatPrice, formatQuantity } from '@/lib/format'
import type { FromState } from '@/lib/use-back-link'
import { useDocumentTitle } from '@/lib/use-document-title'
import { AddToCart } from '@/features/cart'
import {
  ProductCard,
  ProductGrid,
  stockInfo,
  useDiscoveryProduct,
  useDiscoveryProducts,
  type Product,
  type ProductDetail,
} from '@/features/products'
import { useSellers } from '../api/discovery'
import { ProductGallery } from '../components/product-gallery'

const withUnit = (n: number, unit: string | null) => `${formatQuantity(n)}${unit ? ` ${unit}` : ''}`

function Spec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-mist px-4 py-3">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-forest">{children}</dd>
    </div>
  )
}

/** Seller identity card. Public discovery data only; there is no seller phone/email in the API. */
function SellerCard({ product: p }: { product: ProductDetail }) {
  const { data } = useSellers()
  const seller = data?.find((s) => s.id === p.seller_id)
  const location = useLocation()
  const state: FromState = { from: location.pathname + location.search }
  const place = [seller?.city, seller?.state].filter(Boolean).join(', ')

  return (
    <aside aria-labelledby="seller-title" className="surface p-5 sm:p-6">
      <p className="eyebrow">Sold by</p>
      <div className="mt-4 flex items-start gap-4">
        <Avatar name={p.seller_name} src={seller?.logo_url} size="xl" shape="square" />
        <div className="min-w-0 flex-1">
          <h2 id="seller-title" className="text-lg font-semibold text-forest">
            {p.seller_name}
          </h2>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-muted">
            {place && (
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden className="size-3.5" /> {place}
              </span>
            )}
            {seller && (
              <span className="inline-flex items-center gap-1">
                <Package aria-hidden className="size-3.5" /> {seller.product_count}{' '}
                {seller.product_count === 1 ? 'product' : 'products'}
              </span>
            )}
          </p>
          {seller?.description && (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">
              {seller.description}
            </p>
          )}
        </div>
      </div>
      {seller && (
        <Link
          to={`/sellers/${seller.slug}`}
          state={state}
          className={`${buttonStyles({ variant: 'secondary', size: 'sm' })} mt-5 w-full`}
        >
          Visit storefront <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      )}
      <p className="mt-4 flex gap-2 text-xs leading-relaxed text-ink-muted">
        <MessagesSquare aria-hidden className="mt-0.5 size-3.5 shrink-0 text-ink-subtle" />
        You can message the seller once you place an order request; each order opens its own
        conversation.
      </p>
    </aside>
  )
}

const STEPS = [
  { icon: ClipboardList, title: 'Request', text: 'Add to cart and place an order request.' },
  { icon: MessagesSquare, title: 'Talk', text: 'The seller accepts and you chat on the order.' },
  { icon: Handshake, title: 'Agree', text: 'Settle payment and delivery directly with them.' },
]

function HowItWorks() {
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {STEPS.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="rounded-2xl border border-line p-4">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-lime-200 text-forest">
              <Icon aria-hidden className="size-4" />
            </span>
            <span className="font-mono text-[11px] text-ink-muted">0{i + 1}</span>
          </div>
          <p className="mt-3 text-sm font-semibold text-forest">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">{text}</p>
        </li>
      ))}
    </ol>
  )
}

function RelatedRow({
  id,
  eyebrow,
  title,
  products,
  action,
}: {
  id: string
  eyebrow: string
  title: string
  products: Product[]
  action?: React.ReactNode
}) {
  if (products.length === 0) return null
  return (
    <section aria-labelledby={id} className="mt-20 sm:mt-28">
      <SectionHeading id={id} eyebrow={eyebrow} title={title}>
        {action}
      </SectionHeading>
      <ProductGrid className="mt-10">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ProductGrid>
    </section>
  )
}

/**
 * Related products from the real discovery API only: the same seller's other listings, then other
 * sellers' listings in the same domain. (Categories belong to one seller, so "same category" is a
 * subset of "same seller".) Nothing is recommended that the API did not return.
 */
function Related({ product: p }: { product: ProductDetail }) {
  const { data: sellers } = useSellers()
  const slug = sellers?.find((s) => s.id === p.seller_id)?.slug
  const location = useLocation()
  const state: FromState = { from: location.pathname + location.search }
  const sameSeller = useDiscoveryProducts({ sellerId: p.seller_id, limit: 9 })
  const sameDomain = useDiscoveryProducts({ domainId: p.domain_id, limit: 24 })

  const fromSeller = (sameSeller.data?.items ?? []).filter((x) => x.id !== p.id).slice(0, 8)
  const fromOthers = (sameDomain.data?.items ?? [])
    .filter((x) => x.seller_id !== p.seller_id)
    .slice(0, 8)

  return (
    <>
      <RelatedRow
        id="more-seller"
        eyebrow="Same seller"
        title={`More from ${p.seller_name}`}
        products={fromSeller}
        action={
          slug && (sameSeller.data?.total ?? 0) > fromSeller.length + 1 ? (
            <Link
              to={`/sellers/${slug}`}
              state={state}
              className="inline-flex items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              See the whole store <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          ) : undefined
        }
      />
      <RelatedRow
        id="more-domain"
        eyebrow="Other sellers"
        title={`Also in ${p.domain_name}`}
        products={fromOthers}
        action={
          <Link
            to={`/?domain=${p.domain_id}#products`}
            className="inline-flex items-center gap-1 text-sm font-medium text-forest hover:underline"
          >
            Browse {p.domain_name} <ArrowUpRight aria-hidden className="size-4" />
          </Link>
        }
      />
    </>
  )
}

function DetailSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14" aria-hidden>
      <Skeleton className="aspect-square rounded-[2rem] lg:col-span-7" />
      <div className="space-y-4 lg:col-span-5">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-20" />
        <Skeleton className="h-56 rounded-3xl" />
      </div>
    </div>
  )
}

export function ProductDetailPage() {
  const { productId } = useParams()
  const id = /^\d+$/.test(productId ?? '') ? Number(productId) : undefined
  const { data: p, isPending, isError, error, refetch, isFetching } = useDiscoveryProduct(id)
  useDocumentTitle(p?.name)

  const missing = id === undefined || (isError && isNotFound(error))
  const stock = p ? stockInfo(p.available_stock, p.minimum_order_quantity, p.unit) : null

  return (
    <Container className="pt-6 pb-8 sm:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink />
        {p && (
          <Breadcrumbs
            className="hidden md:block"
            items={[
              { label: 'Discover', to: '/' },
              { label: p.domain_name, to: `/?domain=${p.domain_id}#products` },
              {
                label: p.category_name,
                to: `/?domain=${p.domain_id}&category=${p.category_id}#products`,
              },
              { label: p.name },
            ]}
          />
        )}
      </div>

      <div className="mt-6 sm:mt-8">
        {missing ? (
          <EmptyState
            title="Product not found"
            illustration="search"
            action={
              <Link to="/" className={buttonStyles({ variant: 'outline' })}>
                Back to Discover
              </Link>
            }
          >
            It may have been removed or is no longer available.
          </EmptyState>
        ) : isError ? (
          <ErrorState
            title="Couldn’t load this product"
            onRetry={() => refetch()}
            retrying={isFetching}
          />
        ) : isPending ? (
          <DetailSkeleton />
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-10 lg:grid-cols-12 lg:gap-14"
            >
              <div className="min-w-0 lg:col-span-7">
                <div className="lg:sticky lg:top-36">
                  <ProductGallery
                    images={p.images ?? []}
                    productName={p.name}
                    seed={p.slug || String(p.id)}
                  />
                </div>
              </div>

              <div className="min-w-0 lg:col-span-5">
                <p className="flex flex-wrap items-center gap-2 text-xs font-medium">
                  <Link
                    to={`/?domain=${p.domain_id}#products`}
                    className="rounded-full bg-sage px-3 py-1 text-forest transition-colors hover:bg-lime-200"
                  >
                    {p.domain_name}
                  </Link>
                  <Link
                    to={`/?domain=${p.domain_id}&category=${p.category_id}#products`}
                    className="rounded-full px-3 py-1 text-forest ring-1 ring-line transition-colors hover:bg-sage"
                  >
                    {p.category_name}
                  </Link>
                </p>

                <h1 className="mt-4 text-display font-semibold text-forest [overflow-wrap:anywhere]">
                  {p.name}
                </h1>
                <p className="mt-2 text-sm text-ink-muted">
                  by <span className="font-medium text-forest">{p.seller_name}</span>
                </p>

                <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
                  {p.price === null ? (
                    <p className="text-3xl font-semibold text-forest">Price on request</p>
                  ) : (
                    <p className="text-4xl font-semibold tracking-tight text-forest tabular-nums">
                      {formatPrice(p.price)}
                      {p.unit && (
                        <span className="ml-1 text-base font-normal tracking-normal text-ink-muted">
                          / {p.unit}
                        </span>
                      )}
                    </p>
                  )}
                  {stock && (
                    <Badge tone={stock.tone} dot className="mb-1.5">
                      {stock.label}
                    </Badge>
                  )}
                </div>

                {p.description && (
                  <p className="mt-6 max-w-prose leading-relaxed whitespace-pre-line text-charcoal/85">
                    {p.description}
                  </p>
                )}

                <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <Spec label="Minimum order">{withUnit(p.minimum_order_quantity, p.unit)}</Spec>
                  {p.unit && <Spec label="Sold per">{p.unit}</Spec>}
                  {p.available_stock !== null && (
                    <Spec label="Available">
                      {p.available_stock > 0 ? withUnit(p.available_stock, p.unit) : 'None'}
                    </Spec>
                  )}
                </dl>

                <div className="mt-6 rounded-3xl bg-paper p-5 shadow-lift ring-1 ring-line sm:p-6">
                  <AddToCart product={p} />
                </div>

                <div className="mt-6">
                  <SellerCard product={p} />
                </div>
              </div>
            </motion.div>

            <section aria-labelledby="how-title" className="mt-16 sm:mt-20">
              <h2 id="how-title" className="text-title font-semibold text-forest">
                How ordering works on Marto
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Marto never takes payment. Terms are agreed between you and the seller.
              </p>
              <div className="mt-5">
                <HowItWorks />
              </div>
            </section>

            <Related product={p} />
          </>
        )}
      </div>
    </Container>
  )
}
