import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { Photo } from '@/components/ui/photo'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { formatPrice } from '@/lib/format'
import { useDeleteProduct, useProductImages } from '../api/use-products'
import { fmt } from '../stock'
import type { Product } from '../types'
import { DeleteProductConfirm } from './delete-product-confirm'
import { InventorySummary } from './inventory-summary'
import { ProductStatusBadge } from './product-status-badge'

function focusLater(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus())
}

interface Props {
  product: Product
  categoryName?: string
  notify: (message: string, kind: 'success' | 'error') => void
}

export function ProductCard({ product: p, categoryName, notify }: Props) {
  const images = useProductImages(p.id)
  const primary = images.data?.find((i) => i.is_primary)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string>()
  const busy = useRef(false)
  const remove = useDeleteProduct({
    onSuccess: () => {
      busy.current = false
      notify(`“${p.name}” was deleted.`, 'success')
    },
    onError: (e) => {
      busy.current = false
      setConfirming(false)
      setError(
        getErrorStatus(e) === 404
          ? 'This product was already deleted. The list was refreshed.'
          : getErrorMessage(e),
      )
    },
  })

  function deleteIt() {
    if (busy.current) return
    busy.current = true
    setError(undefined)
    remove.mutate(p.id)
  }

  return (
    <li className="min-w-0 surface p-4 sm:p-5" aria-busy={remove.isPending}>
      <div className="flex gap-4">
        <Photo
          src={primary?.image_url}
          alt={primary ? `${p.name} photo` : ''}
          className="aspect-square w-24 shrink-0 sm:w-28"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <ProductStatusBadge active={p.is_active} />
            <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              {categoryName ?? 'Category unavailable'}
            </span>
          </div>
          <h3 className="mt-2 [overflow-wrap:anywhere] text-lg font-medium text-forest">
            {p.name}
          </h3>
          <p className="mt-0.5 text-sm text-charcoal">
            {p.price === null ? 'Price on request' : formatPrice(p.price)}{' '}
            <span className="text-ink-muted">per {p.unit}</span>
          </p>
          <p className="text-sm text-ink-muted">Min. order {fmt(p.minimum_order_quantity)}</p>
          <div className="mt-2">
            <InventorySummary product={p} compact />
          </div>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-danger/40 bg-danger/5 px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      )}

      {confirming ? (
        <DeleteProductConfirm
          name={p.name}
          pending={remove.isPending}
          onConfirm={deleteIt}
          onCancel={() => {
            setConfirming(false)
            focusLater(`delete-product-${p.id}`)
          }}
        />
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to={`/seller/products/${p.id}`}
            aria-label={`Edit ${p.name}`}
            className={buttonStyles({ variant: 'outline', size: 'sm' })}
          >
            Edit
          </Link>
          <Button
            id={`delete-product-${p.id}`}
            variant="ghost"
            size="sm"
            className="text-danger hover:bg-danger/10"
            aria-label={`Delete ${p.name}`}
            disabled={remove.isPending}
            onClick={() => {
              setError(undefined)
              setConfirming(true)
            }}
          >
            Delete
          </Button>
        </div>
      )}
    </li>
  )
}
