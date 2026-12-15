import type { ComponentProps } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  /** Passed to the <input>; supply value/onChange or react-hook-form's register(). */
  inputProps: ComponentProps<'input'>
  onStep: (direction: 1 | -1) => void
  unit?: string
  disabled?: boolean
  invalid?: boolean
  label: string
  /** Disable the minus button (e.g. already at the minimum). */
  minusDisabled?: boolean
  className?: string
}

const stepButton =
  'grid size-10 shrink-0 place-items-center rounded-full text-forest transition-colors hover:bg-sage disabled:pointer-events-none disabled:opacity-35'

/** Decimal-friendly quantity control: [−] [ 1.5 ] [+] unit. */
export function QuantityStepper({
  inputProps,
  onStep,
  unit,
  disabled,
  invalid,
  label,
  minusDisabled,
  className,
}: Props) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        className={cn(
          'flex items-center rounded-full bg-paper p-0.5 ring-1 transition-shadow',
          invalid ? 'ring-danger' : 'ring-line-strong focus-within:ring-2 focus-within:ring-forest',
        )}
      >
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={disabled || minusDisabled}
          onClick={() => onStep(-1)}
          className={stepButton}
        >
          <Minus aria-hidden className="size-4" />
        </button>
        <input
          type="number"
          step="any"
          inputMode="decimal"
          aria-label={label}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className="h-10 w-16 bg-transparent text-center text-base font-semibold text-forest tabular-nums outline-none [appearance:textfield] disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          {...inputProps}
        />
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={disabled}
          onClick={() => onStep(1)}
          className={stepButton}
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </div>
      {unit && <span className="text-sm text-ink-muted">{unit}</span>}
    </div>
  )
}
