import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { NOTES_MAX } from '../schemas'

interface Props extends ComponentProps<'textarea'> {
  length: number
  error?: string
}

/** Optional notes for the sellers, with a live character counter. */
export function CheckoutNotes({ length, error, className, ...props }: Props) {
  const id = useId()
  const over = length > NOTES_MAX
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-forest">
        Notes for the sellers (optional)
      </label>
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-count${error ? ` ${id}-error` : ''}`}
        className={cn(
          'mt-2 w-full border bg-white px-4 py-3 text-base transition-colors placeholder:text-ink-muted/60',
          'focus:border-forest',
          error ? 'border-danger' : 'border-line hover:border-forest/50',
        )}
        {...props}
      />
      <div className="mt-1.5 flex items-start justify-between gap-4">
        {error ? (
          <p id={`${id}-error`} role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : (
          <span />
        )}
        <p
          id={`${id}-count`}
          className={cn('font-mono text-xs', over ? 'text-danger' : 'text-ink-muted')}
        >
          {length}/{NOTES_MAX}
        </p>
      </div>
    </div>
  )
}
