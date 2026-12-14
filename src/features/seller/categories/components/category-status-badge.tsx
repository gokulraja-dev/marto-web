import { cn } from '@/lib/cn'

export function CategoryStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest',
        active
          ? 'bg-lime/70 text-forest ring-1 ring-lime-600/60'
          : 'bg-white text-ink-muted ring-1 ring-line',
      )}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}
