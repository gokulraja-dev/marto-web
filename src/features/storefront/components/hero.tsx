import { motion } from 'motion/react'
import { Container } from '@/components/ui/container'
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
  // Unfiltered one-item query: we only need the marketplace-wide total.
  const products = useDiscoveryProducts({ limit: 1 })

  const stats = [
    { label: 'Products', value: products.data?.total },
    { label: 'Sellers', value: sellers.data?.length },
    { label: 'Domains', value: domains.data?.length },
  ]

  return (
    <Container className="pt-14 sm:pt-20">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="min-w-0 lg:col-span-7"
        >
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Direct from the seller
          </p>
          <h1 className="mt-4 text-display font-semibold text-forest">
            Meet the people behind what you buy.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-muted">
            Browse products across domains, talk to sellers directly, and settle terms between you —
            no middlemen on the deal.
          </p>

          <div className="mt-10 max-w-2xl">
            <SearchForm key={search ?? ''} defaultValue={search} onSearch={onSearch} />
            {domains.data && domains.data.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="text-ink-muted">Browse:</span>
                {domains.data.slice(0, 4).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onPickDomain(d.id)}
                    className="rounded-sm font-medium text-forest underline decoration-lime decoration-2 underline-offset-4 hover:bg-lime"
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
          className="flex flex-col justify-between bg-forest p-8 text-ivory sm:p-10 lg:col-span-5"
        >
          <p className="font-mono text-xs uppercase tracking-widest text-lime">On Marto today</p>
          <dl className="mt-10 divide-y divide-ivory/15">
            {stats.map((s) => (
              <div key={s.label} className="flex items-baseline justify-between py-4">
                <dt className="text-ivory/70">{s.label}</dt>
                <dd className="font-mono text-4xl font-medium tabular-nums">
                  {s.value ?? <span className="text-ivory/30">—</span>}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-sm text-ivory/60">
            Payments and negotiation happen between buyer and seller, outside the platform.
          </p>
        </motion.aside>
      </div>
    </Container>
  )
}
