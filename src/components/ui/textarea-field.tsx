import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Field, fieldError } from './field'

interface Props extends ComponentProps<'textarea'> {
  label: string
  error?: string
  hint?: ReactNode
  aside?: ReactNode
}

export function TextareaField({
  label,
  error,
  hint,
  aside,
  className,
  id,
  rows = 4,
  ...props
}: Props) {
  return (
    <Field label={label} error={error} hint={hint} aside={aside} id={id} className={className}>
      {(control) => (
        <textarea
          {...control}
          rows={rows}
          className={cn(
            'field block w-full resize-y px-4 py-3 text-base leading-relaxed',
            error && fieldError,
          )}
          {...props}
        />
      )}
    </Field>
  )
}
