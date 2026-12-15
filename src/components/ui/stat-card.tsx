import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Skeleton } from './skeleton'

interface Props {
  label: string
  /** `undefined` while loading. */
  value: ReactNode | undefined
  hint?: ReactNode
  icon?: LucideIcon
  /** `forest` for the one headline metric on a dashboard. */
  tone?: 'default' | 'forest'
  loading?: boolean
  /** Makes the whole card a link to the related page. */
  to?: string
  className?: string
}

/** One real metric. Never pass invented or estimated numbers. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
  loading,
  to,
  className,
}: Props) {
  const dark = tone === 'forest'
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className={cn('text-sm font-medium', dark ? 'text-ivory/75' : 'text-ink-muted')}>
          {label}
        </p>
        {Icon && (
          <span
            aria-hidden
            className={cn(
              'grid size-9 place-items-center rounded-xl',
              dark ? 'bg-lime text-forest' : 'bg-sage text-forest',
            )}
          >
            <Icon className="size-4.5" />
          </span>
        )}
      </div>
      <div
        className={cn(
          'mt-4 text-4xl font-semibold tracking-tight tabular-nums',
          dark ? 'text-ivory' : 'text-forest',
        )}
      >
        {loading || value === undefined ? <Skeleton className="h-10 w-20" /> : value}
      </div>
      {hint && (
        <p className={cn('mt-2 text-xs', dark ? 'text-ivory/60' : 'text-ink-muted')}>{hint}</p>
      )}
      {to && (
        <ArrowUpRight
          aria-hidden
          className={cn(
            'absolute right-4 bottom-4 size-4 opacity-0 transition group-hover:opacity-100',
            dark ? 'text-lime' : 'text-forest',
          )}
        />
      )}
    </>
  )
  const cls = cn(
    'group relative block rounded-2xl p-5',
    dark ? 'bg-forest shadow-lift' : 'border border-line bg-paper shadow-card',
    to && 'transition duration-200 hover:-translate-y-0.5 hover:shadow-lift',
    className,
  )
  return to ? (
    <Link to={to} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}
