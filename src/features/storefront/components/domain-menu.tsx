import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Photo } from '@/components/ui/photo'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { useDismiss } from '@/lib/use-dismiss'
import { useDomains } from '../api/discovery'

const domainHref = (id: number) => `/?domain=${id}#products`

/** Desktop "Domains" disclosure: a panel of domain tiles linking to the filtered catalogue. */
export function DomainMenu() {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, root, close, button)
  const domains = useDomains()

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="domain-menu"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors',
          open ? 'bg-forest text-ivory' : 'text-charcoal hover:bg-sage',
        )}
      >
        Domains
        <ChevronDown
          aria-hidden
          className={cn('size-4 transition-transform', open && 'rotate-180')}
        />
      </button>
      {open && (
        <div
          id="domain-menu"
          className="absolute top-full left-0 z-50 mt-3 w-[min(46rem,calc(100vw-4rem))] animate-pop-in rounded-3xl border border-line bg-paper p-3 shadow-overlay"
        >
          <div className="flex items-center justify-between px-3 pt-2 pb-3">
            <p className="eyebrow">Shop by domain</p>
            <Link
              to="/#domains"
              onClick={close}
              className="flex items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              All domains <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
          {domains.isPending ? (
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-20 rounded-2xl" />
              ))}
            </div>
          ) : domains.isError ? (
            <p className="px-3 pb-3 text-sm text-ink-muted">
              Domains couldn’t be loaded right now.
            </p>
          ) : domains.data.length === 0 ? (
            <p className="px-3 pb-3 text-sm text-ink-muted">No domains yet.</p>
          ) : (
            <ul className="grid max-h-[min(60vh,30rem)] grid-cols-2 gap-1.5 overflow-y-auto lg:grid-cols-3">
              {domains.data.map((d) => (
                <li key={d.id}>
                  <Link
                    to={domainHref(d.id)}
                    onClick={close}
                    className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-mist"
                  >
                    <Photo
                      src={d.primary_image}
                      alt=""
                      className="size-14 shrink-0 rounded-xl"
                      fallback={<PatternArt seed={d.slug} />}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-forest">
                        {d.name}
                      </span>
                      {d.description && (
                        <span className="line-clamp-1 text-xs text-ink-muted">{d.description}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
