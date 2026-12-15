import {
  Ban,
  Check,
  CircleSlash,
  ClipboardList,
  Handshake,
  PackageCheck,
  Truck,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/date'
import type { OrderStatus } from '../types'

const STEPS: { status: OrderStatus; label: string; text: string; icon: typeof Check }[] = [
  {
    status: 'REQUESTED',
    label: 'Requested',
    text: 'Sent to the seller, waiting for their reply.',
    icon: ClipboardList,
  },
  {
    status: 'ACCEPTED',
    label: 'Accepted',
    text: 'The seller agreed to fulfil it.',
    icon: Handshake,
  },
  { status: 'DISPATCHED', label: 'Dispatched', text: 'On its way to you.', icon: Truck },
  {
    status: 'DELIVERED',
    label: 'Delivered',
    text: 'The seller marked it delivered. Confirm when you have it.',
    icon: PackageCheck,
  },
  { status: 'COMPLETED', label: 'Completed', text: 'You confirmed receipt.', icon: Check },
]

/**
 * Buyer-facing progress derived only from the current status. The only timestamp shown is the
 * real `created_at` on "Requested": the API keeps no status history, so no other step is dated.
 */
export function BuyerOrderProgress({
  status,
  createdAt,
}: {
  status: OrderStatus
  createdAt: string
}) {
  if (status === 'REJECTED' || status === 'CANCELLED') {
    const rejected = status === 'REJECTED'
    const Icon = rejected ? Ban : CircleSlash
    return (
      <div className="flex items-start gap-4 rounded-2xl bg-mist p-5">
        <span
          className={cn(
            'grid size-11 shrink-0 place-items-center rounded-2xl',
            rejected ? 'bg-danger-soft text-danger' : 'bg-paper text-ink-muted ring-1 ring-line',
          )}
        >
          <Icon aria-hidden className="size-5" />
        </span>
        <div>
          <p className="font-semibold text-forest">
            {rejected ? 'The seller declined this order' : 'This order was cancelled'}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {rejected
              ? 'Nothing more will happen with it. You can still message the seller, or order again.'
              : 'It won’t be fulfilled. The conversation with the seller stays available.'}
          </p>
          <p className="mt-2 text-xs text-ink-muted">Requested {formatDateTime(createdAt)}</p>
        </div>
      </div>
    )
  }

  const current = STEPS.findIndex((s) => s.status === status)
  return (
    <ol aria-label="Order progress" className="grid gap-0 md:grid-cols-5 md:gap-3">
      {STEPS.map((step, i) => {
        const done = i < current || (i === current && status === 'COMPLETED')
        const active = i === current && status !== 'COMPLETED'
        const Icon = step.icon
        return (
          <li
            key={step.status}
            aria-current={i === current ? 'step' : undefined}
            className="relative flex gap-4 pb-6 last:pb-0 md:flex-col md:gap-3 md:pb-0"
          >
            {/* connector: vertical on phones, horizontal from md */}
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-11 bottom-0 left-[1.3rem] w-0.5 md:top-[1.3rem] md:right-[-0.75rem] md:bottom-auto md:left-11 md:h-0.5 md:w-auto',
                  i < current ? 'bg-forest' : 'bg-line-strong',
                )}
              />
            )}
            <span
              className={cn(
                'relative grid size-11 shrink-0 place-items-center rounded-2xl transition-colors',
                done && 'bg-forest text-lime',
                active && 'bg-lime text-forest shadow-pop ring-4 ring-lime/30',
                !done && !active && 'bg-mist text-ink-subtle ring-1 ring-line',
              )}
            >
              {done ? (
                <Check aria-hidden className="size-5" />
              ) : (
                <Icon aria-hidden className="size-5" />
              )}
            </span>
            <span className="min-w-0 pt-1 md:pt-0">
              <span
                className={cn(
                  'block text-sm font-semibold',
                  done || active ? 'text-forest' : 'text-ink-muted',
                )}
              >
                {step.label}
                <span className="sr-only">
                  {done ? ' (done)' : active ? ' (current)' : ' (not yet)'}
                </span>
              </span>
              {(active || (i === current && done)) && (
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                  {step.text}
                </span>
              )}
              {i === 0 && (
                <span className="mt-0.5 block text-xs text-ink-muted">
                  {formatDateTime(createdAt)}
                </span>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
