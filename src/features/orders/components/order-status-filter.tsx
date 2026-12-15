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
      <ul className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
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
                  'inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-forest text-ivory shadow-card'
                    : count === 0
                      ? 'bg-transparent text-ink-muted ring-1 ring-line hover:bg-paper'
                      : 'bg-paper text-forest ring-1 ring-line hover:ring-forest/40',
                )}
              >
                {f.label}
                <span
                  className={cn(
                    'grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs tabular-nums',
                    isActive ? 'bg-lime text-forest' : 'bg-mist text-forest',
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
