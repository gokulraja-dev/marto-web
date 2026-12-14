import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { OrderStatus } from '../types'

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'REQUESTED', label: 'Requested' },
  { status: 'ACCEPTED', label: 'Accepted' },
  { status: 'DISPATCHED', label: 'Dispatched' },
  { status: 'DELIVERED', label: 'Delivered' },
  { status: 'COMPLETED', label: 'Completed' },
]

/** Where the order is in its normal life. Rejected and cancelled orders end the track. */
export function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'REJECTED' || status === 'CANCELLED') {
    return (
      <p className="surface-muted px-4 py-3 text-sm text-forest">
        This order was {status === 'REJECTED' ? 'rejected by the seller' : 'cancelled'}.
      </p>
    )
  }
  const current = STEPS.findIndex((s) => s.status === status)
  return (
    <ol aria-label="Order progress" className="flex">
      {STEPS.map((step, i) => {
        const done = i < current
        const active = i === current
        return (
          <li
            key={step.status}
            aria-current={active ? 'step' : undefined}
            className="relative flex flex-1 flex-col items-center text-center"
          >
            {i > 0 && (
              <span
                aria-hidden
                className={cn(
                  'absolute right-1/2 top-3.5 h-0.5 w-full -translate-y-1/2',
                  i <= current ? 'bg-forest' : 'bg-line',
                )}
              />
            )}
            <span
              aria-hidden
              className={cn(
                'relative grid size-7 place-items-center rounded-full border-2 text-xs',
                done && 'border-forest bg-forest text-lime',
                active && 'border-forest bg-lime text-forest ring-4 ring-lime/40',
                !done && !active && 'border-line bg-white text-ink-muted',
              )}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span
              className={cn(
                'mt-2 text-[11px] leading-tight sm:text-xs',
                active ? 'font-semibold text-forest' : 'text-ink-muted',
              )}
            >
              {step.label}
              {done && <span className="sr-only"> (done)</span>}
              {active && <span className="sr-only"> (current)</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
