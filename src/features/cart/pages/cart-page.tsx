import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Store, Trash2 } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/errors'
import { formatPrice } from '@/lib/format'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useCart, useClearCart } from '../api/use-cart'
import { CartItemRow } from '../components/cart-item-row'
import { CartSummary } from '../components/cart-summary'

function ClearCart() {
  const clear = useClearCart()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          clear.reset()
          setOpen(true)
        }}
      >
        <Trash2 aria-hidden className="size-4" /> Clear cart
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          if (!clear.isPending) clear.mutate(undefined, { onSuccess: () => setOpen(false) })
        }}
        title="Clear your cart?"
        description="Every product from every seller will be removed. This can’t be undone."
        confirmLabel="Clear cart"
        pending={clear.isPending}
        error={clear.isError ? getErrorMessage(clear.error) : null}
      />
    </>
  )
}

function CartSkeleton() {
  return (
    <div aria-hidden className="mt-10 grid gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-56 rounded-3xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-3xl lg:col-span-4" />
    </div>
  )
}

/** Buyer-only (see router). Seller-grouped lines: one order per seller is created at checkout. */
export function CartPage() {
  useDocumentTitle('Your cart')
  const { data: cart, isPending, isError, error, refetch, isFetching } = useCart()
  const count = cart?.total_items ?? 0

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your cart</p>
          <h1 className="mt-2 text-display font-semibold text-forest">
            {cart && count > 0
              ? `${count} ${count === 1 ? 'product' : 'products'} ready to request`
              : 'Cart'}
          </h1>
          {cart && cart.seller_groups.length > 0 && (
            <p className="mt-2 text-sm text-ink-muted">
              From {cart.seller_groups.length}{' '}
              {cart.seller_groups.length === 1 ? 'seller' : 'sellers'} · grouped as they will be
              ordered
            </p>
          )}
        </div>
        {cart && cart.items.length > 0 && <ClearCart />}
      </div>

      {isPending ? (
        <CartSkeleton />
      ) : isError ? (
        <ErrorState
          className="mt-10"
          title="Couldn’t load your cart"
          onRetry={() => refetch()}
          retrying={isFetching}
        >
          {getErrorMessage(error)}
        </ErrorState>
      ) : cart.items.length === 0 ? (
        <EmptyState
          className="mt-10"
          title="Your cart is empty"
          illustration="cart"
          action={
            <Link to="/" className={buttonStyles({ variant: 'primary' })}>
              Browse products
            </Link>
          }
        >
          Find something you need, choose a quantity on its page and add it here. You can order from
          several sellers at once.
        </EmptyState>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-8">
            {cart.seller_groups.map((group, i) => (
              <section
                key={group.seller_id}
                aria-labelledby={`seller-${group.seller_id}`}
                className="overflow-hidden rounded-3xl bg-paper shadow-card ring-1 ring-line"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mist/60 px-5 py-4 sm:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={group.seller_name} size="md" shape="square" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                        <Store aria-hidden className="size-3.5" /> Order request {i + 1} of{' '}
                        {cart.seller_groups.length}
                      </p>
                      <h2
                        id={`seller-${group.seller_id}`}
                        className="truncate font-semibold text-forest"
                      >
                        {group.seller_name}
                      </h2>
                    </div>
                  </div>
                  <p className="text-sm text-ink-muted">
                    Subtotal{' '}
                    <span className="font-semibold text-forest tabular-nums">
                      {group.subtotal === null ? 'Price on request' : formatPrice(group.subtotal)}
                    </span>
                  </p>
                </div>
                <ul className="divide-y divide-line px-5 sm:px-6">
                  {group.items.map((item) => (
                    <CartItemRow key={`${item.id}-${item.quantity}`} item={item} />
                  ))}
                </ul>
              </section>
            ))}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
            >
              ← Continue browsing
            </Link>
          </div>
          <div className="lg:col-span-4">
            <CartSummary cart={cart} />
          </div>
        </div>
      )}
    </Container>
  )
}
