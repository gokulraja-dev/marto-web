import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'

const price = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || (Number.isFinite(Number(v)) && Number(v) >= 0),
    'Enter a positive number',
  )

const schema = z
  .object({ min: price, max: price })
  .refine((v) => v.min === '' || v.max === '' || Number(v.min) <= Number(v.max), {
    message: 'Minimum must not exceed maximum',
    path: ['max'],
  })
type Values = z.infer<typeof schema>

interface Props {
  min?: number
  max?: number
  onApply: (min: number | undefined, max: number | undefined) => void
}

/** Price range for `min_price` / `max_price` on GET /discovery/products. */
export function PriceFilter({ min, max, onApply }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    values: { min: min?.toString() ?? '', max: max?.toString() ?? '' },
  })
  const error = errors.min?.message ?? errors.max?.message

  return (
    <form
      onSubmit={handleSubmit((v) =>
        onApply(v.min === '' ? undefined : Number(v.min), v.max === '' ? undefined : Number(v.max)),
      )}
      className="flex flex-col gap-1"
      aria-label="Price range"
    >
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="price-min">
          Minimum price
        </label>
        <input
          id="price-min"
          inputMode="decimal"
          placeholder="Min ₹"
          aria-invalid={errors.min ? true : undefined}
          className="field h-11 w-24 px-3 text-sm"
          {...register('min')}
        />
        <span aria-hidden className="text-ink-subtle">
          –
        </span>
        <label className="sr-only" htmlFor="price-max">
          Maximum price
        </label>
        <input
          id="price-max"
          inputMode="decimal"
          placeholder="Max ₹"
          aria-invalid={errors.max ? true : undefined}
          className="field h-11 w-24 px-3 text-sm"
          {...register('max')}
        />
        <Button type="submit" variant="secondary" className="h-11">
          Apply
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </form>
  )
}
