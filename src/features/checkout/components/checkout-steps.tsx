import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

const STEPS = [
  { label: 'Delivery address', short: 'Address' },
  { label: 'Review & send', short: 'Review' },
  { label: 'Confirmation', short: 'Done' },
] as const

/** Address → Review → Confirmation. `current` is the 0-based active step; earlier ones are done. */
export function CheckoutSteps({ current, className }: { current: 0 | 1 | 2; className?: string }) {
  return (
    <nav aria-label="Checkout progress" className={className}>
      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map(({ label, short }, i) => {
          const done = i < current || current === 2
          const active = i === current
          return (
            <li
              key={label}
              className={cn(
                'flex min-w-0 items-center gap-2 sm:gap-3',
                i < STEPS.length - 1 ? 'flex-1' : 'flex-none',
              )}
            >
              <span
                aria-current={active ? 'step' : undefined}
                className="flex min-w-0 items-center gap-2"
              >
                <span
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors',
                    done
                      ? 'bg-forest text-lime'
                      : active
                        ? 'bg-lime text-forest ring-4 ring-lime/30'
                        : 'bg-mist text-ink-muted ring-1 ring-line',
                  )}
                >
                  {done ? <Check aria-hidden className="size-4" /> : i + 1}
                </span>
                <span
                  className={cn(
                    'text-sm whitespace-nowrap',
                    active ? 'font-semibold text-forest' : done ? 'text-forest' : 'text-ink-muted',
                    // Phones show only the current label; the others stay readable to screen readers.
                    !active && 'sr-only sm:not-sr-only',
                  )}
                >
                  <span className="sm:hidden">{short}</span>
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sr-only">{done ? ' (done)' : active ? ' (current)' : ''}</span>
                </span>
              </span>
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    'h-px min-w-4 flex-1',
                    i < current ? 'bg-forest' : 'bg-line-strong',
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
