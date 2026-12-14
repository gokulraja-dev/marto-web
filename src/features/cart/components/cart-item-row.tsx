import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Trash2 } from 'lucide-react'
import { Photo } from '@/components/ui/photo'
import { getErrorMessage } from '@/lib/errors'
import { formatPrice, formatQuantity, roundQuantity } from '@/lib/format'
import { useRemoveCartItem, useUpdateCartItem } from '../api/use-cart'
import { quantitySchema, quantityStep } from '../quantity'
import type { CartItem } from '../types'
import { QuantityStepper } from './quantity-stepper'

/**
 * One cart line. The parent keys it by id + quantity, so the draft input resets whenever the
 * server quantity changes.
 */
export function CartItemRow({ item }: { item: CartItem }) {
  const update = useUpdateCartItem()
  const remove = useRemoveCartItem()
  const [draft, setDraft] = useState(String(item.quantity))
  const [localError, setLocalError] = useState<string>()
  // Synchronous in-flight guard: the input is disabled while saving, which makes the browser fire
  // `blur` and would otherwise commit the same value a second time.
  const saving = useRef(false)

  const busy = update.isPending || remove.isPending
  const min = item.minimum_order_quantity
  const step = quantityStep(min)
  const serverError = update.isError
    ? getErrorMessage(update.error)
    : remove.isError
      ? getErrorMessage(remove.error)
      : undefined
  const error = localError ?? serverError

  function commit(raw: string) {
    if (saving.current) return
    const quantity = Number(raw)
    if (raw.trim() !== '' && quantity === item.quantity) {
      setLocalError(undefined)
      return
    }
    const result = quantitySchema({
      min,
      max: item.available_stock,
      unit: item.unit,
    }).safeParse(raw.trim() === '' ? NaN : quantity)
    if (!result.success) {
      setLocalError(result.error.issues[0].message)
      return
    }
    setLocalError(undefined)
    saving.current = true
    update.mutate({ id: item.id, quantity }, { onSettled: () => (saving.current = false) })
  }

  function stepBy(direction: 1 | -1) {
    const current = Number(draft)
    const base = Number.isFinite(current) && draft.trim() !== '' ? current : item.quantity
    const next = Math.max(min, roundQuantity(base + direction * step))
    setDraft(String(next))
    commit(String(next))
  }

  return (
    <li className="py-6">
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-[6rem_1fr_auto]">
        <Photo
          src={item.product_image}
          alt=""
          className="size-20 sm:size-24"
          fallback={
            <span className="font-mono text-[10px] uppercase tracking-widest text-forest/40">
              No photo
            </span>
          }
        />

        <div className="min-w-0">
          <h3 className="text-lg font-medium leading-snug text-forest">
            <Link
              to={`/products/${item.product_id}`}
              className="rounded-md hover:underline hover:underline-offset-4"
            >
              {item.product_name}
            </Link>
          </h3>
          <p className="mt-1 font-mono text-sm text-ink-muted">
            {item.unit_price === null ? (
              'Price on request'
            ) : (
              <>
                {formatPrice(item.unit_price)} / {item.unit}
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Min {formatQuantity(min)} {item.unit}
            {item.available_stock !== null &&
              ` · ${formatQuantity(item.available_stock)} ${item.unit} available`}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <QuantityStepper
              label={`quantity of ${item.product_name}`}
              unit={item.unit}
              disabled={busy}
              invalid={!!error}
              minusDisabled={Number(draft) <= min}
              onStep={stepBy}
              inputProps={{
                value: draft,
                onChange: (e) => {
                  setDraft(e.target.value)
                  setLocalError(undefined)
                  update.reset()
                },
                onBlur: () => commit(draft),
                onKeyDown: (e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    commit(draft)
                  }
                },
              }}
            />
            {busy && (
              <Loader2
                aria-label="Saving"
                role="status"
                className="size-4 animate-spin text-ink-muted"
              />
            )}
          </div>
        </div>

        <div className="flex items-end justify-between gap-4 sm:flex-col sm:items-end sm:justify-between">
          <p className="font-mono text-lg font-medium text-forest">
            {item.line_total === null ? (
              <span className="text-sm">Price on request</span>
            ) : (
              formatPrice(item.line_total)
            )}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (saving.current) return
              saving.current = true
              remove.mutate(item.id, { onSettled: () => (saving.current = false) })
            }}
            aria-label={`Remove ${item.product_name} from cart`}
            className="inline-flex items-center gap-1.5 rounded-md text-sm text-ink-muted transition-colors hover:text-danger disabled:pointer-events-none disabled:opacity-50"
          >
            <Trash2 aria-hidden className="size-4" />
            Remove
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger sm:pl-30">
          {error}
        </p>
      )}
    </li>
  )
}
