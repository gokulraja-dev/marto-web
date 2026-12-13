import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import type { OrderStatus } from '@/types/order'
import { LABEL } from '../status-label'
import { ORDER_STATUSES } from '../types'

interface Props {
  current: OrderStatus | undefined
  /** URL for a filter; changing it always lands on page 1. */
  hrefFor: (status: OrderStatus | undefined) => string
}

/** Filter links (the filter lives in the URL, so it survives reloads and the back button). */
export function OrderStatusFilter({ current, hrefFor }: Props) {
  const options: (OrderStatus | undefined)[] = [undefined, ...ORDER_STATUSES]
  return (
    <nav aria-label="Filter orders by status">
      <ul className="flex flex-wrap gap-2">
        {options.map((s) => {
          const active = s === current
          return (
            <li key={s ?? 'all'}>
              <Link
                to={hrefFor(s)}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'inline-block border px-3 py-1.5 text-sm transition-colors',
                  active
                    ? 'border-forest bg-forest text-ivory'
                    : 'border-line text-forest hover:bg-sage',
                )}
              >
                {s ? LABEL[s] : 'All orders'}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
