import { cn } from '@/lib/cn'

/** Loading placeholder with a soft shimmer. Give it the size of the content it stands in for. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'animate-shimmer rounded-lg bg-[linear-gradient(90deg,var(--color-sage)_0%,var(--color-mist)_40%,var(--color-sage)_80%)] bg-[length:200%_100%]',
        className,
      )}
    />
  )
}
