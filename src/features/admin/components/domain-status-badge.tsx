import { cn } from '@/lib/cn'

export function DomainStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        active
          ? 'bg-lime/60 text-forest ring-1 ring-lime-600/50'
          : 'bg-white text-ink-muted ring-1 ring-line',
      )}
    >
      <span
        aria-hidden
        className={cn('size-1.5 rounded-full', active ? 'bg-forest' : 'bg-ink-muted/60')}
      />
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}
