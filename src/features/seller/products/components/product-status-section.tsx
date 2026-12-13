import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { useUpdateProduct } from '../api/use-products'
import type { Product } from '../types'
import { ProductStatusBadge } from './product-status-badge'

function focusLater(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus())
}

/** Activate / deactivate with `PATCH { is_active }`. Deactivating is not deleting. */
export function ProductStatusSection({ product }: { product: Product }) {
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const busy = useRef(false)
  const update = useUpdateProduct({
    onSuccess: (p) => {
      busy.current = false
      setConfirming(false)
      focusLater('product-status-action')
      setNotice(p.is_active ? 'Product activated.' : 'Product deactivated.')
    },
    onError: (e) => {
      busy.current = false
      setConfirming(false)
      setError(getErrorStatus(e) === 404 ? 'This product no longer exists.' : getErrorMessage(e))
    },
  })

  function setActive(active: boolean) {
    if (busy.current) return
    busy.current = true
    setError(undefined)
    setNotice(undefined)
    update.mutate({ id: product.id, payload: { is_active: active } })
  }

  return (
    <section aria-labelledby="product-status" className="border border-line bg-white p-5 sm:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="product-status" className="text-xl font-semibold text-forest">
          Visibility
        </h2>
        <ProductStatusBadge active={product.is_active} />
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        {product.is_active
          ? 'Buyers can see and order this product.'
          : 'Hidden from buyers, who can’t order it. Nothing is deleted.'}
      </p>

      {confirming ? (
        <div
          role="group"
          aria-label="Confirm deactivating this product"
          className="mt-4"
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !update.isPending) {
              setConfirming(false)
              focusLater('product-status-action')
            }
          }}
        >
          <p className="text-sm font-medium text-forest">Deactivate this product?</p>
          <p className="mt-1 text-sm text-ink-muted">
            It will disappear from the storefront and can’t be added to carts until you activate it
            again. Existing orders aren’t affected.
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={update.isPending}
              onClick={() => setActive(false)}
            >
              {update.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
              Yes, deactivate
            </Button>
            <Button
              variant="ghost"
              size="sm"
              autoFocus
              disabled={update.isPending}
              onClick={() => {
                setConfirming(false)
                focusLater('product-status-action')
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : product.is_active ? (
        <Button
          id="product-status-action"
          variant="outline"
          className="mt-4"
          onClick={() => {
            setError(undefined)
            setNotice(undefined)
            setConfirming(true)
          }}
        >
          Deactivate
        </Button>
      ) : (
        <Button
          id="product-status-action"
          variant="accent"
          className="mt-4"
          disabled={update.isPending}
          onClick={() => setActive(true)}
        >
          {update.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Activate
        </Button>
      )}

      <div role="status" aria-live="polite" className="empty:hidden">
        {notice && <p className="mt-4 text-sm text-forest">{notice}</p>}
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  )
}
