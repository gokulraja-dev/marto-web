import { Link, Navigate } from 'react-router-dom'
import { Bell, CheckCircle2, ClipboardList, ExternalLink, FolderTree, Package } from 'lucide-react'
import { Container } from '@/components/ui/container'
import { buttonStyles } from '@/components/ui/button-styles'
import { isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'
import { useSellerProfile } from '../api/use-seller-profile'
import { useSellerCategories } from '../categories/api/use-categories'
import { GettingStarted } from '../dashboard/components/getting-started'
import { MetricCard } from '../dashboard/components/metric-card'
import { OrderStatusOverview } from '../dashboard/components/order-status-overview'
import { QuickActions } from '../dashboard/components/quick-actions'
import { RecentOrders } from '../dashboard/components/recent-orders'
import { useRecentSellerOrders, useSellerOrderCounts } from '../orders/api/use-seller-orders'
import { useSellerProducts } from '../products/api/use-products'
import { ProfileLoadError } from '../components/profile-load-error'

/**
 * Seller dashboard. Every section loads and fails on its own, and a failed request is shown as
 * failed, never as 0. Data sources:
 *  - products / categories: the full lists (`/products/me`, `/categories/me`, not paginated)
 *  - order counts: the `total` of `GET /orders/seller?limit=1&status=S`, one request per status
 *  - total orders + recent: `GET /orders/seller?page=1&limit=5` (`total` = all orders)
 */
export function SellerHomePage() {
  useDocumentTitle('Seller dashboard')
  const firstname = useAuthStore((s) => s.user?.firstname)
  const profile = useSellerProfile()
  const products = useSellerProducts()
  const categories = useSellerCategories()
  const recent = useRecentSellerOrders(5)
  const counts = useSellerOrderCounts()

  if (profile.isError && isNotFound(profile.error)) return <Navigate to="/seller/profile" replace />
  if (profile.isPending) {
    return (
      <Container className="py-12 sm:py-16">
        <div aria-hidden className="space-y-4">
          <div className="h-4 w-32 animate-pulse rounded-lg bg-sage" />
          <div className="h-12 w-full max-w-xl animate-pulse rounded-lg bg-sage" />
          <div className="mt-10 h-48 animate-pulse rounded-lg bg-sage" />
        </div>
      </Container>
    )
  }
  if (profile.isError) {
    return (
      <Container className="py-12 sm:py-16">
        <ProfileLoadError error={profile.error} onRetry={() => void profile.refetch()} />
      </Container>
    )
  }

  const requested = counts.find((c) => c.status === 'REQUESTED')
  const productCount = products.data?.length
  const activeCount = products.data?.filter((p) => p.is_active).length
  const onboarding =
    products.isSuccess &&
    categories.isSuccess &&
    (products.data.length === 0 || categories.data.length === 0)

  return (
    <Container className="py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Welcome{firstname ? `, ${firstname}` : ''}
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">Dashboard</h1>
          <p className="mt-4 max-w-2xl [overflow-wrap:anywhere] text-ink-muted">
            Here’s what’s happening at{' '}
            <span className="font-medium text-forest">{profile.data.business_name}</span>.
          </p>
        </div>
        {profile.data.is_active && (
          <Link
            to={`/sellers/${profile.data.slug}`}
            className={buttonStyles({ variant: 'outline' })}
          >
            View public storefront <ExternalLink aria-hidden className="size-4" />
          </Link>
        )}
      </div>

      <section aria-label="Overview" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          emphasis
          label="Pending orders"
          icon={Bell}
          to="/seller/orders?status=REQUESTED"
          value={requested?.count}
          failed={requested?.isError}
          onRetry={() => void requested?.refetch()}
          note={
            requested?.count ? 'Waiting for you to accept or reject' : 'Nothing waiting for you'
          }
        />
        <MetricCard
          label="Total orders"
          icon={ClipboardList}
          to="/seller/orders"
          value={recent.data?.total}
          failed={recent.isError}
          onRetry={() => void recent.refetch()}
        />
        <MetricCard
          label="Total products"
          icon={Package}
          to="/seller/products"
          value={productCount}
          failed={products.isError}
          onRetry={() => void products.refetch()}
          note={
            productCount !== undefined && activeCount !== undefined
              ? `${productCount - activeCount} inactive`
              : undefined
          }
        />
        <MetricCard
          label="Active products"
          icon={CheckCircle2}
          to="/seller/products"
          value={activeCount}
          failed={products.isError}
          onRetry={() => void products.refetch()}
          note="Visible to buyers"
        />
        <MetricCard
          label="Categories"
          icon={FolderTree}
          to="/seller/categories"
          value={categories.data?.length}
          failed={categories.isError}
          onRetry={() => void categories.refetch()}
        />
      </section>

      {onboarding && (
        <div className="mt-8">
          <GettingStarted
            hasCategories={categories.data.length > 0}
            hasProducts={products.data.length > 0}
          />
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <OrderStatusOverview counts={counts} />
        <RecentOrders
          orders={recent.data?.items}
          isError={recent.isError}
          error={recent.error}
          onRetry={() => void recent.refetch()}
        />
      </div>

      <div className="mt-10">
        <QuickActions />
      </div>
    </Container>
  )
}
