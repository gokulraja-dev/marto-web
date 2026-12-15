import type { ComponentProps, ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Field, fieldError } from './field'

interface Props extends ComponentProps<'select'> {
  label: string
  error?: string
  hint?: ReactNode
  hideLabel?: boolean
}

/** Native select (best keyboard and mobile behaviour) with Marto styling. */
export function SelectField({
  label,
  error,
  hint,
  hideLabel,
  className,
  id,
  children,
  ...props
}: Props) {
  return (
    <Field
      label={label}
      error={error}
      hint={hint}
      hideLabel={hideLabel}
      id={id}
      className={className}
    >
      {(control) => (
        <div className="relative">
          <select
            {...control}
            className={cn(
              'field h-12 w-full cursor-pointer appearance-none pr-11 pl-4 text-base',
              error && fieldError,
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink-muted"
          />
        </div>
      )}
    </Field>
  )
}
