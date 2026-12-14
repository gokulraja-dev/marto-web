import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage, isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useSellerCategories } from '../../categories/api/use-categories'
import { useSellerProducts } from '../api/use-products'
import { ProductCard } from '../components/product-card'

type StatusFilter = 'all' | 'active' | 'inactive'

interface Notice {
  message: string
  kind: 'success' | 'error'
}

/** Seller-only (see router). Search and status filter run client-side over the fetched list. */
export function SellerProductsPage() {
  useDocumentTitle('Products')
  const location = useLocation()
  const products = useSellerProducts()
  const categories = useSellerCategories()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [local, setLocal] = useState<Notice>()
  const fromState = (location.state as { notice?: string } | null)?.notice
  const notice: Notice | undefined =
    local ?? (fromState ? { message: fromState, kind: 'success' } : undefined)

  const categoryName = useMemo(() => {
    const map = new Map((categories.data ?? []).map((c) => [c.id, c.name]))
    return (id: number) => map.get(id)
  }, [categories.data])

  const list = products.data
  const noProfile = products.isError && isNotFound(products.error)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (list ?? []).filter(
      (p) =>
        (status === 'all' || (status === 'active') === p.is_active) &&
        (q === '' || p.name.toLowerCase().includes(q)),
    )
  }, [list, search, status])

  const createLink = (
    <Link to="/seller/products/new" className={buttonStyles({ variant: 'accent' })}>
      <Plus aria-hidden className="size-4" /> Create product
    </Link>
  )

  return (
    <Container className="py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your store</p>
          <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">Products</h1>
          <p className="mt-4 max-w-2xl text-ink-muted">
            Everything you sell. Edit details, adjust stock, manage photos, or hide a product from
            buyers by deactivating it.
          </p>
        </div>
        {list && list.length > 0 && createLink}
      </div>

      <div role="status" aria-live="polite" className="mt-6 empty:hidden">
        {notice?.kind === 'success' && (
          <p className="surface-muted px-4 py-3 text-sm text-forest">{notice.message}</p>
        )}
      </div>

      {products.isPending ? (
        <div aria-hidden className="mt-10 grid gap-6 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-lg bg-sage" />
          ))}
        </div>
      ) : noProfile ? (
        <div className="mt-10">
          <EmptyState title="Set up your store profile first">
            You need a store profile before you can add products.{' '}
            <Link to="/seller/profile" className="font-medium text-forest underline">
              Go to store profile
            </Link>
          </EmptyState>
        </div>
      ) : products.isError ? (
        <div className="mt-10">
          <EmptyState title="Couldn’t load your products" alert>
            {getErrorMessage(products.error)}{' '}
            <button
              onClick={() => void products.refetch()}
              className="font-medium text-forest underline"
            >
              Try again
            </button>
          </EmptyState>
        </div>
      ) : products.data.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="No products yet">
            Add your first product to start selling.
            <div className="mt-4">{createLink}</div>
          </EmptyState>
        </div>
      ) : (
        <>
          {notice?.kind === 'error' && (
            <p
              role="alert"
              className="mt-6 rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
            >
              {notice.message}
            </p>
          )}
          <div className="surface mt-8 flex flex-wrap items-end gap-4 p-4 sm:p-5">
            <label className="block text-sm font-medium text-forest">
              Search by name
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="mt-1 block w-full min-w-[14rem] field px-3 py-2 text-sm font-normal text-charcoal"
              />
            </label>
            <label className="block text-sm font-medium text-forest">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusFilter)}
                className="mt-1 block field px-3 py-2 text-sm font-normal text-charcoal"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            <p className="pb-2 text-sm text-ink-muted" aria-live="polite">
              {filtered.length} of {products.data.length}{' '}
              {products.data.length === 1 ? 'product' : 'products'}
            </p>
          </div>
          {filtered.length === 0 ? (
            <p className="mt-8 text-ink-muted">No products match your search.</p>
          ) : (
            <ul className="mt-6 grid gap-6 md:grid-cols-2">
              {filtered.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  categoryName={categoryName(p.category_id)}
                  notify={(message, kind) => setLocal({ message, kind })}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </Container>
  )
}
