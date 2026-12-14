import { motion } from 'motion/react'
import { Container } from '@/components/ui/container'
import { Photo } from '@/components/ui/photo'
import { SectionHeading } from '@/components/ui/section-heading'
import { cn } from '@/lib/cn'
import { DomainIcon } from '../domain-icon'
import { useDomains } from '../api/discovery'
import type { Domain } from '../types'

interface Props {
  selectedId?: number
  onSelect: (domainId: number | undefined) => void
}

/** Tile artwork for a domain without a photo: a monogram watermark with an icon medallion. */
function DomainBadge({ name, selected }: { name: string; selected: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        'relative grid size-full place-items-center overflow-hidden',
        selected ? 'bg-forest-700' : 'bg-gradient-to-br from-sage to-sage/40',
      )}
    >
      <span
        className={cn(
          'absolute -bottom-6 -right-2 select-none text-[8rem] font-semibold leading-none',
          selected ? 'text-ivory/[0.06]' : 'text-forest/[0.07]',
        )}
      >
        {name.charAt(0).toUpperCase()}
      </span>
      <span
        className={cn(
          'relative grid size-14 place-items-center rounded-2xl shadow-card transition-transform duration-300 ease-out-soft group-hover:scale-105',
          selected ? 'bg-lime text-forest' : 'bg-white text-forest',
        )}
      >
        <DomainIcon name={name} className="size-7" />
      </span>
    </div>
  )
}

function DomainTile({
  domain,
  selected,
  onClick,
}: {
  domain: Domain
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border text-left shadow-card transition duration-200 ease-out-soft hover:-translate-y-0.5 hover:shadow-lift',
        selected
          ? 'border-forest bg-forest text-ivory'
          : 'border-line bg-white hover:border-forest/40',
      )}
    >
      <Photo
        src={domain.primary_image}
        alt={`${domain.name} domain`}
        className="aspect-[4/3] w-full rounded-none"
        fallback={<DomainBadge name={domain.name} selected={selected} />}
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-base font-semibold leading-snug">{domain.name}</h3>
        {domain.description && (
          <p className={cn('line-clamp-2 text-sm', selected ? 'text-ivory/70' : 'text-ink-muted')}>
            {domain.description}
          </p>
        )}
      </div>
    </button>
  )
}

export function DomainSection({ selectedId, onSelect }: Props) {
  const { data, isPending, isError, refetch } = useDomains()

  return (
    <section id="domains" aria-labelledby="domains-title" className="mt-24 scroll-mt-28 sm:mt-32">
      <Container>
        <SectionHeading
          id="domains-title"
          eyebrow="Shop by domain"
          title="Every kind of supplier, one place"
        />

        {isError ? (
          <p role="alert" className="mt-10 text-ink-muted">
            Couldn’t load domains.{' '}
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </p>
        ) : (
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-6">
            {isPending
              ? Array.from({ length: 5 }, (_, i) => (
                  <li key={i} className="h-60 animate-pulse rounded-2xl bg-sage" aria-hidden />
                ))
              : data.map((d, i) => (
                  <motion.li
                    key={d.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.45, delay: (i % 5) * 0.05 }}
                  >
                    <DomainTile
                      domain={d}
                      selected={d.id === selectedId}
                      onClick={() => onSelect(d.id === selectedId ? undefined : d.id)}
                    />
                  </motion.li>
                ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
