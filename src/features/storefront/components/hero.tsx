import { motion } from 'motion/react'
import { Container } from '@/components/ui/container'
import { Photo } from '@/components/ui/photo'
import { useDiscoveryProducts } from '@/features/products'
import { useDomains, useSellers } from '../api/discovery'
import { SearchForm } from './search-form'

interface Props {
  search?: string
  onSearch: (term: string) => void
  onPickDomain: (domainId: number) => void
}

const ease = [0.22, 1, 0.36, 1] as const

export function Hero({ search, onSearch, onPickDomain }: Props) {
  const domains = useDomains()
  const sellers = useSellers()
  // Unfiltered: gives the marketplace-wide total and a few newest photos for the hero.
  const products = useDiscoveryProducts({ limit: 4 })

  const stats = [
    { label: 'Products', value: products.data?.total },
    { label: 'Sellers', value: sellers.data?.length },
    { label: 'Domains', value: domains.data?.length },
  ]

  const showcase = (products.data?.items ?? []).filter((p) => p.primary_image).slice(0, 3)

  return (
    <Container className="pt-8 sm:pt-12">
      <div className="relative overflow-hidden rounded-[2rem] border border-line bg-white shadow-card">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-lime/30 blur-3xl"
        />
        <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-14 lg:p-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="flex min-w-0 flex-col justify-center lg:col-span-7"
          >
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-sage px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-widest text-forest">
              <span aria-hidden className="size-1.5 rounded-full bg-forest" />
              Direct from the seller
            </p>
            <h1 className="mt-6 text-display font-semibold text-forest">
              Meet the people behind what you buy.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-muted">
              Browse products across domains, talk to sellers directly, and settle terms between you
              — no middlemen on the deal.
            </p>

            <div className="mt-9 max-w-2xl">
              <SearchForm key={search ?? ''} defaultValue={search} onSearch={onSearch} />
              {domains.data && domains.data.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
                  <span className="mr-1 text-ink-muted">Browse:</span>
                  {domains.data.slice(0, 4).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onPickDomain(d.id)}
                      className="rounded-full border border-line bg-white px-3.5 py-1.5 font-medium text-forest transition-colors hover:border-forest hover:bg-lime"
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          <motion.aside
            aria-label="Marketplace at a glance"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.15 }}
            className="flex flex-col gap-5 self-center rounded-3xl bg-forest p-5 text-ivory shadow-lift sm:p-7 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs uppercase tracking-widest text-lime">
                On Marto today
              </p>
              <span aria-hidden className="size-2 rounded-full bg-lime" />
            </div>

            {showcase.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {showcase.map((p) => (
                  <Photo
                    key={p.id}
                    src={p.primary_image}
                    alt=""
                    className="aspect-[4/5] rounded-xl ring-1 ring-ivory/10"
                  />
                ))}
              </div>
            )}

            <dl className="grid grid-cols-3 gap-3">
              {stats.map((s, i) => (
                <div
                  key={s.label}
                  className={
                    i === 0
                      ? 'rounded-2xl bg-lime px-4 py-4 text-forest'
                      : 'rounded-2xl bg-ivory/[0.07] px-4 py-4'
                  }
                >
                  <dd className="font-mono text-3xl font-medium tabular-nums">
                    {s.value ?? <span className="opacity-30">—</span>}
                  </dd>
                  <dt
                    className={
                      i === 0 ? 'mt-1 text-sm text-forest/75' : 'mt-1 text-sm text-ivory/70'
                    }
                  >
                    {s.label}
                  </dt>
                </div>
              ))}
            </dl>
            <p className="text-sm text-ivory/60">
              Payments and negotiation happen between buyer and seller, outside the platform.
            </p>
          </motion.aside>
        </div>
      </div>
    </Container>
  )
}
