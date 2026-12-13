import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '@/components/ui/empty-state'
import { Container } from '@/components/ui/container'
import { getErrorMessage, getErrorStatus, isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useSellerCategories } from '../../categories/api/use-categories'
import { useDeleteProduct, useSellerProducts } from '../api/use-products'
import { DeleteProductConfirm } from '../components/delete-product-confirm'
import { InventorySummary } from '../components/inventory-summary'
import { ProductForm } from '../components/product-form'
import { ProductImagesSection } from '../components/product-images-section'
import { ProductStatusSection } from '../components/product-status-section'
import { StockAdjustForm } from '../components/stock-adjust-form'
import { isTracked } from '../stock'

function focusLater(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus())
}

const section = 'border border-line bg-white p-5 sm:p-8'

/** There is no GET /products/{id}: the product is read from the seller's product list. */
export function SellerProductEditPage() {
  const { productId } = useParams()
  const id = /^[1-9]\d*$/.test(productId ?? '') ? Number(productId) : undefined
  const navigate = useNavigate()
  const products = useSellerProducts()
  const categories = useSellerCategories()
  const product = products.data?.find((p) => p.id === id)
  useDocumentTitle(product ? `Edit ${product.name}` : 'Edit product')
  const [saved, setSaved] = useState<string>()
  const [confirming, setConfirming] = useState(false)
  const [deleteError, setDeleteError] = useState<string>()
  const busy = useRef(false)
  const remove = useDeleteProduct({
    onSuccess: () => {
      busy.current = false
      navigate('/seller/products', {
        replace: true,
        state: { notice: 'The product was deleted.' },
      })
    },
    onError: (e) => {
      busy.current = false
      setConfirming(false)
      setDeleteError(
        getErrorStatus(e) === 404
          ? 'This product was already deleted. The list was refreshed.'
          : getErrorMessage(e),
      )
    },
  })

  const back = (
    <Link to="/seller/products" className="text-sm font-medium text-forest underline">
      ← Back to products
    </Link>
  )

  function shell(body: React.ReactNode) {
    return (
      <Container className="py-12 sm:py-16">
        {back}
        <div className="mt-8">{body}</div>
      </Container>
    )
  }

  if (id === undefined) return shell(<EmptyState title="Product not found" />)
  if (products.isPending || categories.isPending) {
    return shell(<div aria-hidden className="h-96 animate-pulse bg-sage" />)
  }
  if (products.isError) {
    return shell(
      isNotFound(products.error) ? (
        <EmptyState title="Set up your store profile first">
          <Link to="/seller/profile" className="font-medium text-forest underline">
            Go to store profile
          </Link>
        </EmptyState>
      ) : (
        <EmptyState title="Couldn’t load this product" alert>
          {getErrorMessage(products.error)}{' '}
          <button
            onClick={() => void products.refetch()}
            className="font-medium text-forest underline"
          >
            Try again
          </button>
        </EmptyState>
      ),
    )
  }
  if (categories.isError) {
    return shell(
      <EmptyState title="Couldn’t load your categories" alert>
        {getErrorMessage(categories.error)}{' '}
        <button
          onClick={() => void categories.refetch()}
          className="font-medium text-forest underline"
        >
          Try again
        </button>
      </EmptyState>,
    )
  }
  if (!product) {
    return shell(
      <EmptyState title="Product not found">
        It may have been deleted, or it isn’t one of your products.
      </EmptyState>,
    )
  }

  return (
    <Container className="py-12 sm:py-16">
      {back}
      <h1 className="mt-6 [overflow-wrap:anywhere] text-4xl font-semibold text-forest sm:text-5xl">
        {product.name}
      </h1>
      <div className="mt-10 grid max-w-3xl gap-8">
        <div role="status" aria-live="polite" className="empty:hidden">
          {saved && (
            <p className="border border-line bg-sage/40 px-4 py-3 text-sm text-forest">{saved}</p>
          )}
        </div>

        <section aria-labelledby="product-details" className={section}>
          <h2 id="product-details" className="mb-6 text-xl font-semibold text-forest">
            Details
          </h2>
          <ProductForm
            key={`${product.id}-${product.name}-${product.price}-${product.unit}-${product.minimum_order_quantity}-${product.category_id}-${product.description}`}
            product={product}
            categories={categories.data}
            onSaved={() => setSaved('Product details saved.')}
            onUnchanged={() => setSaved('Nothing to save: no changes were made.')}
            onStale={() => void products.refetch()}
          />
        </section>

        <section aria-labelledby="product-inventory" className={section}>
          <h2 id="product-inventory" className="text-xl font-semibold text-forest">
            Inventory
          </h2>
          <div className="mt-4">
            <InventorySummary product={product} />
          </div>
          {isTracked(product) ? (
            <StockAdjustForm product={product} />
          ) : (
            <p className="mt-4 text-sm text-ink-muted">
              Stock limits aren’t enforced for this product, so there is nothing to adjust.
              Inventory tracking can’t be switched on after a product is created.
            </p>
          )}
        </section>

        <ProductStatusSection product={product} />
        <ProductImagesSection productId={product.id} />

        <section aria-labelledby="product-delete" className={section}>
          <h2 id="product-delete" className="text-xl font-semibold text-forest">
            Delete product
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Deleting is permanent. To just hide the product, deactivate it instead.
          </p>
          {deleteError && (
            <p role="alert" className="mt-4 text-sm text-danger">
              {deleteError}
            </p>
          )}
          {confirming ? (
            <DeleteProductConfirm
              name={product.name}
              pending={remove.isPending}
              onConfirm={() => {
                if (busy.current) return
                busy.current = true
                setDeleteError(undefined)
                remove.mutate(product.id)
              }}
              onCancel={() => {
                setConfirming(false)
                focusLater('delete-product-open')
              }}
            />
          ) : (
            <button
              id="delete-product-open"
              onClick={() => {
                setDeleteError(undefined)
                setConfirming(true)
              }}
              className="mt-4 border border-danger px-4 py-2 text-sm font-medium text-danger"
            >
              Delete product…
            </button>
          )}
        </section>
      </div>
    </Container>
  )
}
