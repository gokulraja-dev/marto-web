import { cn } from '@/lib/cn'

export function CategoryStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'px-2 py-0.5 font-mono text-xs uppercase tracking-widest',
        active ? 'bg-lime text-forest' : 'border border-line text-ink-muted',
      )}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}
