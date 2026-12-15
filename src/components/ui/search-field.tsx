import type { ComponentProps } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props extends Omit<ComponentProps<'input'>, 'size'> {
  /** Accessible name (visually hidden). */
  label: string
  size?: 'sm' | 'md' | 'lg'
  /** Shows a clear button while there is a value. */
  onClear?: () => void
}

const heights = { sm: 'h-9 text-sm', md: 'h-11 text-sm', lg: 'h-13 text-base' }

/** Search input with a leading icon. Wrap in a `<form role="search">` that owns submission. */
export function SearchField({
  label,
  size = 'md',
  onClear,
  className,
  id,
  value,
  ...props
}: Props) {
  const showClear = onClear && typeof value === 'string' && value.length > 0
  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-subtle"
      />
      <input
        id={id}
        type="search"
        autoComplete="off"
        value={value}
        className={cn(
          'field w-full pl-10 [&::-webkit-search-cancel-button]:appearance-none',
          showClear ? 'pr-10' : 'pr-4',
          heights[size],
        )}
        {...props}
      />
      {showClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-ink-muted hover:bg-sage hover:text-forest"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  )
}
