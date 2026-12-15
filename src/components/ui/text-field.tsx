import { useState, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Field, fieldError } from './field'

interface Props extends ComponentProps<'input'> {
  label: string
  error?: string
  hint?: ReactNode
  aside?: ReactNode
}

/** Labelled input with accessible error/hint wiring. `type="password"` gets a show/hide toggle. */
export function TextField({ label, error, hint, aside, type, className, id, ...props }: Props) {
  const [revealed, setRevealed] = useState(false)
  const isPassword = type === 'password'

  return (
    <Field label={label} error={error} hint={hint} aside={aside} id={id} className={className}>
      {(control) => (
        <div className="relative">
          <input
            {...control}
            type={isPassword && revealed ? 'text' : type}
            className={cn(
              'field h-12 w-full px-4 text-base',
              error && fieldError,
              isPassword && 'pr-12',
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              aria-label={revealed ? 'Hide password' : 'Show password'}
              aria-pressed={revealed}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-lg text-ink-muted hover:text-forest"
            >
              {revealed ? (
                <EyeOff aria-hidden className="size-5" />
              ) : (
                <Eye aria-hidden className="size-5" />
              )}
            </button>
          )}
        </div>
      )}
    </Field>
  )
}
