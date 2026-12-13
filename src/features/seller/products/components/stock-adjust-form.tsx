import { useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { roundQuantity } from '@/lib/format'
import { useUpdateProduct } from '../api/use-products'
import { stockAdjustmentError } from '../errors'
import { adjustmentAmount, stockAdjustmentSchema, type StockAdjustmentValues } from '../schemas'
import { fmt, sellableStock } from '../stock'
import type { Product } from '../types'

/**
 * Tracked products only. The number entered is a signed CHANGE to physical stock (not the new
 * total). Nothing is shown as changed until the server confirms and the product is refetched.
 */
export function StockAdjustForm({ product }: { product: Product }) {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors },
  } = useForm<StockAdjustmentValues>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: { amount: '' },
  })
  const submitting = useRef(false)
  const [notice, setNotice] = useState<string>()
  const update = useUpdateProduct()
  const physical = product.available_stock ?? 0
  const sellable = sellableStock(product) ?? 0

  const raw = useWatch({ control, name: 'amount' }) ?? ''
  const typed = Number(raw)
  const valid = raw.trim() !== '' && Number.isFinite(typed) && typed !== 0
  const preview = valid ? roundQuantity(physical + typed) : undefined

  function onSubmit(values: StockAdjustmentValues) {
    if (submitting.current) return
    const amount = adjustmentAmount(values)
    // Client-side guard that mirrors the backend rule; the backend stays authoritative.
    if (amount < 0 && -amount > sellable) {
      return setError('amount', {
        message: `You can remove at most ${fmt(sellable)} (the sellable stock). The rest is reserved for accepted orders.`,
      })
    }
    submitting.current = true
    setNotice(undefined)
    update.mutate(
      { id: product.id, payload: { stock_adjustment: amount } },
      {
        onSuccess: () => {
          submitting.current = false
          reset({ amount: '' })
          setNotice('Stock updated.')
        },
        onError: (e) => {
          submitting.current = false
          setError('root', { message: stockAdjustmentError(e) })
        },
      },
    )
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      noValidate
      aria-label="Adjust stock"
      className="mt-6 border-t border-line pt-6"
    >
      <h3 className="text-base font-semibold text-forest">Adjust stock</h3>
      <p className="mt-1 text-sm text-ink-muted">
        Enter the <strong className="font-medium">change</strong>, not the new total: use{' '}
        <span className="font-mono">10</span> to add 10, or <span className="font-mono">-5</span> to
        remove 5. Stock reserved for accepted orders can’t be removed.
      </p>
      <fieldset disabled={update.isPending} className="mt-4 flex flex-wrap items-start gap-3">
        <TextField
          label="Change in stock"
          inputMode="decimal"
          autoComplete="off"
          className="w-full max-w-xs"
          error={errors.amount?.message}
          {...register('amount')}
        />
        <Button type="submit" variant="primary" className="mt-7" disabled={update.isPending}>
          {update.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Apply change
        </Button>
      </fieldset>
      {preview !== undefined && (
        <p className="mt-2 text-sm text-ink-muted">
          Physical stock would become{' '}
          <span className="font-medium text-forest">{fmt(preview)}</span>.
        </p>
      )}
      {errors.root && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {errors.root.message}
        </p>
      )}
      <div role="status" aria-live="polite" className="empty:hidden">
        {notice && <p className="mt-3 text-sm text-forest">{notice}</p>}
      </div>
    </form>
  )
}
