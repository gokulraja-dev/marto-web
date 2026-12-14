import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { useAddresses } from '@/features/addresses'
import { useCart } from '@/features/cart'
import { getErrorMessage } from '@/lib/errors'
import { formatPrice } from '@/lib/format'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useCheckout } from '../api/use-checkout'
import { pickAddressId } from '../address-selection'
import { CheckoutAddressSection } from '../components/checkout-address-section'
import { CheckoutNotes } from '../components/checkout-notes'
import { CheckoutOrderReview } from '../components/checkout-order-review'
import { describeCheckoutError, STALE_CART_ERROR, type CheckoutError } from '../errors'
import { charCount, checkoutFormSchema, toNotes, type CheckoutFormValues } from '../schemas'
import type { ConfirmationState } from '../types'
import type { Cart } from '@/features/cart'

const cartSignature = (cart: Cart) =>
  cart.items.map((i) => `${i.id}:${i.quantity}:${i.unit_price}`).join('|')

function SectionTitle({ n, children }: { n: number; children: string }) {
  return (
    <h2 className="flex items-center gap-3 text-xl font-semibold text-forest">
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-full bg-forest font-mono text-sm text-lime"
      >
        {n}
      </span>
      {children}
    </h2>
  )
}

function Skeleton() {
  return (
    <div aria-hidden className="mt-10 grid gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <div className="h-40 animate-pulse rounded-lg bg-sage" />
        <div className="h-56 animate-pulse rounded-lg bg-sage" />
      </div>
      <div className="h-72 animate-pulse rounded-lg bg-sage lg:col-span-4" />
    </div>
  )
}

/** Buyer-only (see router). One screen: address, read-only review, notes, then submit. */
export function CheckoutPage() {
  useDocumentTitle('Checkout')
  const navigate = useNavigate()
  const cartQuery = useCart()
  const addressesQuery = useAddresses()
  const { refetch: refetchCart } = cartQuery
  const { refetch: refetchAddresses } = addressesQuery

  const [chosenId, setChosenId] = useState<number | null>(null)
  const [addressError, setAddressError] = useState<string>()
  const [error, setError] = useState<CheckoutError>()
  const [uncertain, setUncertain] = useState(false)
  const [possiblyPlaced, setPossiblyPlaced] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [checking, setChecking] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const inFlight = useRef(false) // synchronous guard against double submits

  const checkout = useCheckout((data, variables) => {
    const state: ConfirmationState = { orders: data.orders, sellerNames: variables.sellerNames }
    navigate('/orders/confirmation', { replace: true, state })
  })

  const { register, handleSubmit, control, formState } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: { notes: '' },
  })
  const notesLength = charCount(useWatch({ control, name: 'notes' }) ?? '')

  // Never trust data from another tab or an earlier visit: refresh both on entry.
  useEffect(() => {
    void refetchCart()
    void refetchAddresses()
  }, [refetchCart, refetchAddresses])

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const cart = cartQuery.data
  const addresses = addressesQuery.data
  const addressId = addresses ? pickAddressId(addresses, chosenId) : null
  const pending = checkout.isPending

  async function onSubmit(values: CheckoutFormValues) {
    if (inFlight.current || !cart) return
    if (addressId === null) {
      setAddressError('Choose a delivery address.')
      return
    }
    inFlight.current = true
    setError(undefined)
    setAddressError(undefined)

    // The backend orders whatever is in the cart at submit time. Make sure that is still what
    // the buyer reviewed (it may have changed in another tab) before sending anything.
    setPreparing(true)
    const fresh = (await refetchCart()).data
    setPreparing(false)
    if (!fresh) {
      inFlight.current = false
      setError({ kind: 'other', message: 'Couldn’t refresh your cart. Please try again.' })
      return
    }
    if (cartSignature(fresh) !== cartSignature(cart)) {
      inFlight.current = false
      setError(STALE_CART_ERROR)
      return
    }

    const sellerNames = Object.fromEntries(
      cart.seller_groups.map((g) => [g.seller_id, g.seller_name]),
    )
    checkout.mutate(
      { payload: { address_id: addressId, notes: toNotes(values.notes) }, sellerNames },
      {
        onError: (e) => {
          inFlight.current = false
          const described = describeCheckoutError(e)
          setError(described)
          if (described.kind === 'address') {
            setChosenId(null)
            void refetchAddresses()
          }
          if (described.kind === 'uncertain') {
            setUncertain(true)
            setPossiblyPlaced(true)
          }
          if (described.kind === 'busy') setCooldown(described.retryAfter ?? 1)
        },
      },
    )
  }

  async function checkCart() {
    setChecking(true)
    await refetchCart()
    setChecking(false)
    setUncertain(false)
    setError(undefined)
  }

  if (checkout.isSuccess) return null // navigating to the confirmation page

  return (
    <Container className="py-12 sm:py-16">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Back to cart
      </Link>
      <p className="mt-6 font-mono text-xs uppercase tracking-widest text-ink-muted">
        Buyer checkout
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">Checkout</h1>

      {!cart && cartQuery.isPending ? (
        <Skeleton />
      ) : !cart ? (
        <div className="mt-10">
          <EmptyState title="Couldn’t load your cart" alert>
            {getErrorMessage(cartQuery.error)}{' '}
            <button onClick={() => refetchCart()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        </div>
      ) : cart.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="Your cart is empty">
            {possiblyPlaced ? (
              <>
                If you just tried to place an order request, it probably went through. Check{' '}
                <Link to="/account/orders" className="font-medium text-forest underline">
                  My orders
                </Link>{' '}
                to confirm.
              </>
            ) : (
              'Add products before checking out.'
            )}
            <div>
              <Link to="/" className={`${buttonStyles({ variant: 'accent' })} mt-4`}>
                Browse products
              </Link>
            </div>
          </EmptyState>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="mt-10">
          {error && (
            <div
              role="alert"
              className="mb-8 rounded-xl border border-danger/40 bg-danger/5 px-5 py-4"
            >
              <p className="text-sm text-danger">{error.message}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {error.kind === 'uncertain' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={checkCart}
                    disabled={checking}
                  >
                    {checking && <Loader2 aria-hidden className="size-4 animate-spin" />}
                    Check my cart
                  </Button>
                )}
                {['stale-cart', 'inventory', 'cart'].includes(error.kind) && (
                  <Link to="/cart" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
                    Review cart
                  </Link>
                )}
              </div>
            </div>
          )}

          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-12 lg:col-span-8">
              <section aria-labelledby="co-address">
                <div id="co-address">
                  <SectionTitle n={1}>Delivery address</SectionTitle>
                </div>
                <div className="mt-5">
                  <CheckoutAddressSection
                    query={addressesQuery}
                    selectedId={addressId}
                    onSelect={(id) => {
                      setChosenId(id)
                      setAddressError(undefined)
                    }}
                    disabled={pending}
                    error={addressError}
                  />
                </div>
              </section>

              <section aria-labelledby="co-review">
                <div id="co-review" className="flex items-baseline justify-between gap-4">
                  <SectionTitle n={2}>Review your order</SectionTitle>
                  <Link to="/cart" className="text-sm font-medium text-forest underline">
                    Change in cart
                  </Link>
                </div>
                <div className="mt-5">
                  <CheckoutOrderReview cart={cart} />
                </div>
              </section>

              <section aria-labelledby="co-notes">
                <div id="co-notes">
                  <SectionTitle n={3}>Notes</SectionTitle>
                </div>
                <fieldset disabled={pending} className="mt-5">
                  <CheckoutNotes
                    length={notesLength}
                    error={formState.errors.notes?.message}
                    {...register('notes')}
                  />
                </fieldset>
              </section>
            </div>

            <div className="lg:col-span-4">
              <aside aria-label="Order summary" className="surface p-6 lg:sticky lg:top-24">
                <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                  Summary
                </p>
                <dl className="mt-5 divide-y divide-line">
                  <div className="flex justify-between py-3 text-sm">
                    <dt className="text-ink-muted">Items</dt>
                    <dd className="font-mono text-forest">{cart.total_items}</dd>
                  </div>
                  <div className="flex justify-between py-3 text-sm">
                    <dt className="text-ink-muted">
                      {cart.seller_groups.length === 1 ? 'Order request' : 'Order requests'}
                    </dt>
                    <dd className="font-mono text-forest">{cart.seller_groups.length}</dd>
                  </div>
                  <div className="flex items-baseline justify-between py-4">
                    <dt className="font-medium text-forest">Total</dt>
                    <dd className="font-mono text-2xl font-medium text-forest">
                      {cart.total_amount === null ? (
                        <span className="text-base">Price on request</span>
                      ) : (
                        formatPrice(cart.total_amount)
                      )}
                    </dd>
                  </div>
                </dl>
                {cart.total_amount === null && (
                  <p className="text-sm text-ink-muted">
                    Some items are priced on request, so a total can’t be calculated.
                  </p>
                )}
                {cart.seller_groups.length > 1 && (
                  <p className="mt-3 text-sm text-ink-muted">
                    One separate order request is sent to each seller.
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="mt-6 w-full"
                  disabled={
                    pending ||
                    preparing ||
                    uncertain ||
                    cooldown > 0 ||
                    !addresses ||
                    addresses.length === 0
                  }
                >
                  {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
                  {pending
                    ? 'Placing request…'
                    : cooldown > 0
                      ? `Try again in ${cooldown}s`
                      : 'Place order request'}
                </Button>
                {uncertain && (
                  <p className="mt-3 text-sm text-ink-muted">
                    Check your cart before trying again.
                  </p>
                )}
                <p className="mt-4 border-t border-line pt-4 text-sm text-ink-muted">
                  Payment is arranged directly with each seller. Marto does not collect payment.
                </p>
              </aside>
            </div>
          </div>
        </form>
      )}
    </Container>
  )
}
