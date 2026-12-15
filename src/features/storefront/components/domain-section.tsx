import { useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Container } from '@/components/ui/container'
import { ErrorState } from '@/components/ui/error-state'
import { Photo } from '@/components/ui/photo'
import { SectionHeading } from '@/components/ui/section-heading'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { DomainIcon } from '../domain-icon'
import { useDomains } from '../api/discovery'
import type { Domain } from '../types'

interface Props {
  selectedId?: number
  onSelect: (domainId: number | undefined) => void
}

// Bento rhythm for the first tiles on wide screens: one feature tile, then a mix.
const SPANS = [
  'lg:col-span-2 lg:row-span-2',
  'lg:col-span-1 lg:row-span-1',
  'lg:col-span-1 lg:row-span-1',
  'lg:col-span-1 lg:row-span-2',
  'lg:col-span-1 lg:row-span-1',
  'lg:col-span-2 lg:row-span-1',
  'lg:col-span-1 lg:row-span-1',
]
const FEATURED = SPANS.length

function DomainTile({
  domain,
  selected,
  feature,
  className,
  onSelect,
}: {
  domain: Domain
  selected: boolean
  feature?: boolean
  className?: string
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'group relative isolate block min-h-44 overflow-hidden rounded-3xl text-left shadow-card transition duration-300 ease-out-soft hover:-translate-y-0.5 hover:shadow-lift',
        selected && 'ring-4 ring-lime ring-offset-2 ring-offset-canvas',
        className,
      )}
    >
      {/* Wrapped: Photo carries its own `relative`, which cn() would not override. */}
      <span aria-hidden className="absolute inset-0 -z-10">
        <Photo
          src={domain.primary_image}
          alt=""
          className="size-full"
          fallback={<PatternArt seed={domain.slug} />}
        />
      </span>
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-950/85 via-forest-950/25 to-transparent"
      />
      <span className="flex h-full flex-col justify-between p-5 sm:p-6">
        <span className="flex items-start justify-between">
          <span className="grid size-10 place-items-center rounded-xl bg-paper/90 text-forest shadow-card backdrop-blur">
            <DomainIcon name={domain.name} className="size-5" />
          </span>
          <span className="grid size-9 place-items-center rounded-full bg-lime text-forest opacity-0 transition duration-300 group-hover:opacity-100">
            <ArrowUpRight aria-hidden className="size-4" />
          </span>
        </span>
        <span className="mt-4 block">
          <span
            className={cn(
              'block font-semibold text-ivory',
              feature ? 'text-2xl sm:text-3xl' : 'text-lg',
            )}
          >
            {domain.name}
          </span>
          {domain.description && (
            <span
              className={cn(
                // No `block` here: it would override line-clamp's display.
                'mt-1 text-sm text-ivory/75',
                feature ? 'line-clamp-2 max-w-sm' : 'line-clamp-2',
              )}
            >
              {domain.description}
            </span>
          )}
          {selected && (
            <span className="mt-3 inline-flex rounded-full bg-lime px-2.5 py-1 text-xs font-medium text-forest">
              Filtering by this domain
            </span>
          )}
        </span>
      </span>
    </button>
  )
}

/** "Shop by domain" bento mosaic. Selecting a domain filters the catalogue below. */
export function DomainSection({ selectedId, onSelect }: Props) {
  const domains = useDomains()
  const [showAll, setShowAll] = useState(false)
  const list = domains.data ?? []
  const featured = list.slice(0, FEATURED)
  const rest = list.slice(FEATURED)

  return (
    <section id="domains" aria-labelledby="domains-title" className="scroll-mt-32 py-16 sm:py-24">
      <Container>
        <SectionHeading
          id="domains-title"
          eyebrow="Shop by domain"
          title="Everything, sorted by what it is"
        >
          {list.length > 0 && (
            <p className="text-sm text-ink-muted">
              {list.length} {list.length === 1 ? 'domain' : 'domains'} · choose one to filter
              products
            </p>
          )}
        </SectionHeading>

        <div className="mt-10">
          {domains.isPending ? (
            <div className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {SPANS.map((s, i) => (
                <Skeleton key={i} className={cn('h-full rounded-3xl', s)} />
              ))}
            </div>
          ) : domains.isError ? (
            <ErrorState
              size="compact"
              title="Couldn’t load domains"
              onRetry={() => domains.refetch()}
              retrying={domains.isFetching}
            />
          ) : list.length === 0 ? null : (
            <>
              <ul className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] sm:gap-4 lg:grid-cols-4">
                {featured.map((d, i) => (
                  <li key={d.id} className={cn(i === 0 && 'col-span-2', SPANS[i])}>
                    <DomainTile
                      domain={d}
                      feature={i === 0}
                      selected={d.id === selectedId}
                      className="size-full"
                      onSelect={() => onSelect(d.id === selectedId ? undefined : d.id)}
                    />
                  </li>
                ))}
              </ul>
              {rest.length > 0 && (
                <>
                  {showAll && (
                    <ul className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                      {rest.map((d) => (
                        <li key={d.id}>
                          <DomainTile
                            domain={d}
                            selected={d.id === selectedId}
                            className="h-40 w-full"
                            onSelect={() => onSelect(d.id === selectedId ? undefined : d.id)}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      aria-expanded={showAll}
                      onClick={() => setShowAll((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-forest shadow-card ring-1 ring-line transition hover:ring-forest/40"
                    >
                      {showAll ? 'Show fewer domains' : `Show all ${list.length} domains`}
                      <ChevronDown
                        aria-hidden
                        className={cn('size-4 transition-transform', showAll && 'rotate-180')}
                      />
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </Container>
    </section>
  )
}
