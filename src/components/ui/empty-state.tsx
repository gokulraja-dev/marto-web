import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { SpotIllustration, type SpotName } from '@/components/illustrations/spot-illustration'

interface Props {
  title: string
  children?: ReactNode
  /** Mark failures so screen readers announce them. */
  alert?: boolean
  /** Spot illustration; defaults to an open box (or a warning when `alert`). */
  illustration?: SpotName
  /** Next step: a button or link. */
  action?: ReactNode
  /** `compact` for panels and side columns. */
  size?: 'default' | 'compact'
  className?: string
}

export function EmptyState({
  title,
  children,
  alert,
  illustration,
  action,
  size = 'default',
  className,
}: Props) {
  const compact = size === 'compact'
  return (
    <div
      role={alert ? 'alert' : undefined}
      className={cn(
        'relative flex flex-col items-center overflow-hidden rounded-3xl border border-line bg-paper text-center',
        compact ? 'px-5 py-8' : 'px-6 py-14 sm:py-16',
        className,
      )}
    >
      <div
        aria-hidden
        className="bg-dots absolute inset-x-0 top-0 h-32 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <SpotIllustration
        name={illustration ?? (alert ? 'error' : 'box')}
        className={cn('relative', compact ? 'size-24' : 'size-36')}
      />
      <p
        className={cn(
          'relative font-semibold text-forest',
          compact ? 'mt-3 text-base' : 'mt-5 text-xl',
        )}
      >
        {title}
      </p>
      {children && (
        <div className="relative mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          {children}
        </div>
      )}
      {action && <div className="relative mt-6 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}
