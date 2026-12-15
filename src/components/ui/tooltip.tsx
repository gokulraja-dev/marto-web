import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  content: string
  side?: 'top' | 'bottom'
  /** Receives the props to spread on the trigger (adds aria-describedby). */
  children: (trigger: { 'aria-describedby': string }) => ReactNode
}

/** Short supplementary text on hover and keyboard focus. Never put essential info only here. */
export function Tooltip({ content, side = 'top', children }: Props) {
  const id = useId()
  return (
    <span className="group/tooltip relative inline-flex">
      {children({ 'aria-describedby': id })}
      <span
        role="tooltip"
        id={id}
        className={cn(
          'pointer-events-none absolute left-1/2 z-50 w-max max-w-56 -translate-x-1/2 rounded-lg bg-forest-950 px-2.5 py-1.5 text-xs font-medium text-ivory shadow-pop',
          // display:none until shown, so a hidden tooltip never widens the page.
          'hidden animate-fade-in group-focus-within/tooltip:block group-hover/tooltip:block',
          side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
        )}
      >
        {content}
      </span>
    </span>
  )
}
