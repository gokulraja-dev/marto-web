import { Link, useNavigate } from 'react-router-dom'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useSellerCategories } from '../../categories/api/use-categories'
import { ProductForm } from '../components/product-form'

export function SellerProductNewPage() {
  useDocumentTitle('Create product')
  const navigate = useNavigate()
  const categories = useSellerCategories()

  return (
    <Container className="py-12 sm:py-16">
      <Link to="/seller/products" className="text-sm font-medium text-forest underline">
        ← Back to products
      </Link>
      <h1 className="mt-6 text-4xl font-semibold text-forest sm:text-5xl">Create product</h1>
      <p className="mt-4 max-w-2xl text-ink-muted">
        Add the details first. You can upload photos and adjust stock right after it’s created.
      </p>
      <div className="mt-10 max-w-3xl">
        {categories.isPending ? (
          <div aria-hidden className="h-96 animate-pulse rounded-lg bg-sage" />
        ) : categories.isError ? (
          <EmptyState title="Couldn’t load your categories" alert>
            {getErrorMessage(categories.error)}{' '}
            <button
              onClick={() => void categories.refetch()}
              className="font-medium text-forest underline"
            >
              Try again
            </button>
          </EmptyState>
        ) : (
          <ProductForm
            categories={categories.data}
            onCreated={(p) => navigate(`/seller/products/${p.id}`, { replace: true })}
            onCancel={() => navigate('/seller/products')}
          />
        )}
      </div>
    </Container>
  )
}
