import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  loading?: boolean
  highlight?: boolean
}

export function StatTile({ label, value, hint, icon: Icon, loading, highlight }: Props) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-2xl border p-4 shadow-card sm:p-5',
        highlight ? 'border-forest bg-forest text-ivory' : 'border-line bg-white',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className={cn('text-sm font-medium', highlight ? 'text-ivory/80' : 'text-ink-muted')}>
          {label}
        </p>
        <span
          aria-hidden
          className={cn(
            'grid size-9 place-items-center rounded-xl',
            highlight ? 'bg-lime text-forest' : 'bg-sage text-forest',
          )}
        >
          <Icon className="size-[18px]" />
        </span>
      </div>
      {loading ? (
        <div aria-hidden className="mt-4 h-9 w-16 animate-pulse rounded-lg bg-sage" />
      ) : (
        <p className="mt-3 font-mono text-3xl sm:text-4xl font-semibold tracking-tight">{value}</p>
      )}
      {hint && (
        <p className={cn('mt-2 text-xs', highlight ? 'text-ivory/70' : 'text-ink-muted')}>{hint}</p>
      )}
    </div>
  )
}
