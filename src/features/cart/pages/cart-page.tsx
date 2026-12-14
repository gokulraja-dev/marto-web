import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage } from '@/lib/errors'
import { formatPrice } from '@/lib/format'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useCart, useClearCart } from '../api/use-cart'
import { CartItemRow } from '../components/cart-item-row'
import { CartSummary } from '../components/cart-summary'

function ClearCart() {
  const clear = useClearCart()
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
        Clear cart
      </Button>
    )
  }
  return (
    <div role="group" aria-label="Confirm clearing the cart" className="flex items-center gap-2">
      <span className="text-sm text-ink-muted">Remove everything?</span>
      <Button
        variant="outline"
        size="sm"
        disabled={clear.isPending}
        onClick={() => clear.mutate(undefined, { onSettled: () => setConfirming(false) })}
      >
        {clear.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        Yes, clear
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={clear.isPending}
        onClick={() => setConfirming(false)}
      >
        Cancel
      </Button>
      {clear.isError && (
        <p role="alert" className="text-sm text-danger">
          {getErrorMessage(clear.error)}
        </p>
      )}
    </div>
  )
}

function Skeleton() {
  return (
    <div aria-hidden className="mt-10 grid gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {[0, 1].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-lg bg-sage" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-lg bg-sage lg:col-span-4" />
    </div>
  )
}

/** Buyer-only (see router). Seller-grouped lines: one order per seller is created at checkout. */
export function CartPage() {
  useDocumentTitle('Your cart')
  const { data: cart, isPending, isError, error, refetch } = useCart()

  return (
    <Container className="py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Buyer cart</p>
          <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">Your cart</h1>
        </div>
        {cart && cart.items.length > 0 && <ClearCart />}
      </div>

      {isPending ? (
        <Skeleton />
      ) : isError ? (
        <div className="mt-10">
          <EmptyState title="Couldn’t load your cart" alert>
            {getErrorMessage(error)}{' '}
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        </div>
      ) : cart.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="Your cart is empty">
            <Link to="/" className={`${buttonStyles({ variant: 'accent' })} mt-4`}>
              Browse products
            </Link>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-6 lg:col-span-8">
            {cart.seller_groups.map((group) => (
              <section
                key={group.seller_id}
                aria-labelledby={`seller-${group.seller_id}`}
                className="surface overflow-hidden"
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-line bg-sage/40 px-5 py-4 sm:px-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                      Sold by
                    </p>
                    <h2
                      id={`seller-${group.seller_id}`}
                      className="text-xl font-semibold text-forest"
                    >
                      {group.seller_name}
                    </h2>
                  </div>
                  <p className="text-right text-sm text-ink-muted">
                    Subtotal{' '}
                    <span className="font-mono font-medium text-forest">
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
          </div>
          <div className="lg:col-span-4">
            <CartSummary cart={cart} />
          </div>
        </div>
      )}
    </Container>
  )
}
