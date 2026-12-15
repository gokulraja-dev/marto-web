import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface FieldControlProps {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}

interface Props {
  label: string
  /** Hidden visually, still announced. */
  hideLabel?: boolean
  hint?: ReactNode
  error?: string
  /** Shown beside the label, e.g. "Optional" or a character count. */
  aside?: ReactNode
  id?: string
  className?: string
  children: (control: FieldControlProps) => ReactNode
}

/** Label, hint and error wiring shared by every form control. */
export function Field({ label, hideLabel, hint, error, aside, id, className, children }: Props) {
  const autoId = useId()
  const controlId = id ?? autoId
  const describedBy =
    [hint && !error && `${controlId}-hint`, error && `${controlId}-error`]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div className={className}>
      <div className={cn('flex items-baseline justify-between gap-3', hideLabel && 'sr-only')}>
        <label htmlFor={controlId} className="block text-sm font-medium text-forest">
          {label}
        </label>
        {aside && <span className="text-xs text-ink-muted">{aside}</span>}
      </div>
      <div className={cn(!hideLabel && 'mt-2')}>
        {children({
          id: controlId,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': describedBy,
        })}
      </div>
      {hint && !error && (
        <p id={`${controlId}-hint`} className="mt-1.5 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${controlId}-error`} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

/** Error colouring for any `field` control. */
export const fieldError =
  'border-danger hover:border-danger focus:border-danger focus:ring-danger/10'
