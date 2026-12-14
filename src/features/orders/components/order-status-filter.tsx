import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { FILTERS, type StatusFilter } from '../order-filters'

interface Props {
  active: StatusFilter
  counts: Record<StatusFilter, number>
  hrefFor: (status: StatusFilter) => string
}

/** Status chips with live counts. Links (not buttons), so the filter lives in the URL. */
export function OrderStatusFilter({ active, counts, hrefFor }: Props) {
  return (
    <nav aria-label="Filter orders by status">
      <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {FILTERS.map((f) => {
          const isActive = f.value === active
          const count = counts[f.value]
          return (
            <li key={f.value} className="shrink-0">
              <Link
                to={hrefFor(f.value)}
                replace
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-forest bg-forest text-ivory shadow-sm'
                    : 'border-line bg-white text-forest hover:border-forest/40 hover:bg-sage/50',
                  !isActive && count === 0 && 'text-ink-muted',
                )}
              >
                {f.label}
                <span
                  className={cn(
                    'rounded-full px-1.5 font-mono text-xs',
                    isActive ? 'bg-ivory/15 text-lime' : 'bg-sage text-forest',
                  )}
                >
                  {count}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
