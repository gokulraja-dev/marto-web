import { motion } from 'motion/react'
import { Container } from '@/components/ui/container'
import { Photo } from '@/components/ui/photo'
import { SectionHeading } from '@/components/ui/section-heading'
import { cn } from '@/lib/cn'
import { useDomains } from '../api/discovery'
import type { Domain } from '../types'

interface Props {
  selectedId?: number
  onSelect: (domainId: number | undefined) => void
}

function DomainTile({
  domain,
  index,
  selected,
  onClick,
}: {
  domain: Domain
  index: number
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'group flex h-full flex-col border text-left transition-colors duration-200',
        selected
          ? 'border-forest bg-forest text-ivory'
          : 'border-line bg-white hover:border-forest',
      )}
    >
      <Photo
        src={domain.primary_image}
        alt={`${domain.name} domain`}
        className="aspect-[4/3] w-full"
        fallback={
          <span className="font-mono text-5xl font-medium text-forest/25">
            {String(index + 1).padStart(2, '0')}
          </span>
        }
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
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {isPending
              ? Array.from({ length: 5 }, (_, i) => (
                  <li key={i} className="h-60 animate-pulse bg-sage" aria-hidden />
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
                      index={i}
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
