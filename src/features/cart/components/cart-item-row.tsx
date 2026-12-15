import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Trash2 } from 'lucide-react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Photo } from '@/components/ui/photo'
import { stockInfo } from '@/features/products'
import { cn } from '@/lib/cn'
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

  // Same availability wording as product cards; nothing is said when stock isn't tracked.
  const stock = stockInfo(item.available_stock, min, item.unit)

  return (
    <li className="py-5 sm:py-6">
      <div className="flex gap-4 sm:gap-5">
        <Link
          to={`/products/${item.product_id}`}
          tabIndex={-1}
          aria-hidden
          className="group block shrink-0"
        >
          <Photo
            src={item.product_image}
            alt=""
            radius="rounded-2xl"
            className="size-20 ring-1 ring-line/60 ring-inset sm:size-28"
            fallback={<PatternArt seed={`product-${item.product_id}`} />}
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <h3 className="font-semibold leading-snug text-forest [overflow-wrap:anywhere]">
              <Link
                to={`/products/${item.product_id}`}
                className="rounded-sm hover:underline hover:underline-offset-4"
              >
                {item.product_name}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              {item.unit_price === null ? (
                'Price on request'
              ) : (
                <>
                  <span className="font-medium text-charcoal tabular-nums">
                    {formatPrice(item.unit_price)}
                  </span>{' '}
                  / {item.unit}
                </>
              )}
              <span aria-hidden> · </span>
              Min. {formatQuantity(min)} {item.unit}
            </p>
            {stock && stock.tone !== 'success' && (
              <p
                className={cn(
                  'mt-1 text-xs font-medium',
                  stock.tone === 'danger' ? 'text-danger' : 'text-warning',
                )}
              >
                {stock.label}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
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

          <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-between">
            <p className="text-lg font-semibold text-forest tabular-nums">
              {item.line_total === null ? (
                <span className="text-sm font-medium">Price on request</span>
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
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:pointer-events-none disabled:opacity-50"
            >
              <Trash2 aria-hidden className="size-4" />
              Remove
            </button>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger sm:pl-33">
          {error}
        </p>
      )}
    </li>
  )
}
