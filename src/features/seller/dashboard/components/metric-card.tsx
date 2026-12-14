import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  label: string
  icon: LucideIcon
  to: string
  /** `undefined` while loading; ignored when `failed`. */
  value: number | undefined
  failed?: boolean
  onRetry?: () => void
  /** Small line under the number (only shown with a real value). */
  note?: ReactNode
  /** Visually stronger card for what needs the seller's attention. */
  emphasis?: boolean
}

/**
 * A metric tile. A failed request is shown as such with a retry; it is never rendered as 0.
 * The whole tile links to the page where the number can be acted on.
 */
export function MetricCard({
  label,
  icon: Icon,
  to,
  value,
  failed,
  onRetry,
  note,
  emphasis,
}: Props) {
  const tone = emphasis
    ? 'border-forest bg-forest text-ivory shadow-lift'
    : 'border-line bg-white text-forest shadow-card'
  const muted = emphasis ? 'text-ivory/75' : 'text-ink-muted'
  return (
    <div className={cn('relative rounded-2xl border p-5 sm:p-6', tone)}>
      <div className="flex items-center justify-between gap-3">
        <p className={cn('font-mono text-[11px] uppercase tracking-widest', muted)}>{label}</p>
        <Icon aria-hidden className={cn('size-5', emphasis ? 'text-lime' : 'text-forest/60')} />
      </div>
      <div className="mt-4 min-h-12">
        {failed ? (
          <div role="alert">
            <p className="text-sm">Couldn’t load</p>
            {onRetry && (
              <button onClick={onRetry} className="mt-1 text-sm font-medium underline">
                Try again
              </button>
            )}
          </div>
        ) : value === undefined ? (
          <div
            aria-hidden
            className={cn(
              'h-10 w-16 animate-pulse rounded-md',
              emphasis ? 'bg-ivory/20' : 'bg-sage',
            )}
          />
        ) : (
          <>
            <p className="font-mono text-4xl font-medium tabular-nums">{value}</p>
            {note && <p className={cn('mt-1 text-sm', muted)}>{note}</p>}
          </>
        )}
      </div>
      {/* Stretched link: the tile is one big target, but the retry button stays clickable. */}
      <Link
        to={to}
        aria-label={`Go to ${label}`}
        className={cn('absolute inset-0', failed && 'pointer-events-none')}
      />
      {failed && onRetry && <span className="sr-only">Use Try again to reload this number.</span>}
    </div>
  )
}
