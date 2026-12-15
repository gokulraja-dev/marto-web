import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Loader2, MapPin, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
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
import { CheckoutSteps } from '../components/checkout-steps'
import { describeCheckoutError, STALE_CART_ERROR, type CheckoutError } from '../errors'
import { charCount, checkoutFormSchema, toNotes, type CheckoutFormValues } from '../schemas'
import type { ConfirmationState } from '../types'
import type { Cart } from '@/features/cart'

const cartSignature = (cart: Cart) =>
  cart.items.map((i) => `${i.id}:${i.quantity}:${i.unit_price}`).join('|')

function CheckoutSkeleton() {
  return (
    <div aria-hidden className="mt-10 grid gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <Skeleton className="h-44 rounded-3xl" />
        <Skeleton className="h-56 rounded-3xl" />
      </div>
      <Skeleton className="h-80 rounded-3xl lg:col-span-4" />
    </div>
  )
}

/**
 * Buyer-only (see router). Two steps here (address, then review + notes + submit) and the
 * confirmation page as the third. The submit logic is unchanged by the steps.
 */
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
  const [step, setStep] = useState<0 | 1>(0)
  const stepHeading = useRef<HTMLHeadingElement>(null)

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
            setStep(0)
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

  function goTo(next: 0 | 1) {
    if (next === 1 && addressId === null) {
      setAddressError('Choose a delivery address.')
      return
    }
    setAddressError(undefined)
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    requestAnimationFrame(() => stepHeading.current?.focus({ preventScroll: true }))
  }

  const selectedAddress = addresses?.find((a) => a.id === addressId)
  const noAddresses = !addresses || addresses.length === 0

  if (checkout.isSuccess) return null // navigating to the confirmation page

  return (
    <Container className="py-10 sm:py-14">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Back to cart
      </Link>
      <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1 className="mt-2 text-display font-semibold text-forest">Send your order request</h1>
        </div>
        <CheckoutSteps current={step} className="w-full lg:max-w-xl" />
      </div>

      {!cart && cartQuery.isPending ? (
        <CheckoutSkeleton />
      ) : !cart ? (
        <ErrorState
          className="mt-10"
          title="Couldn’t load your cart"
          onRetry={() => refetchCart()}
          retrying={cartQuery.isFetching}
        >
          {getErrorMessage(cartQuery.error)}
        </ErrorState>
      ) : cart.items.length === 0 ? (
        <EmptyState
          className="mt-10"
          title="Your cart is empty"
          illustration="cart"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              {possiblyPlaced && (
                <Link to="/account/orders" className={buttonStyles({ variant: 'primary' })}>
                  Check My orders
                </Link>
              )}
              <Link
                to="/"
                className={buttonStyles({ variant: possiblyPlaced ? 'outline' : 'primary' })}
              >
                Browse products
              </Link>
            </div>
          }
        >
          {possiblyPlaced
            ? 'If you just tried to place an order request, it probably went through. Check My orders to confirm.'
            : 'Add products before checking out.'}
        </EmptyState>
      ) : (
        <form
          onSubmit={(e) => {
            // Only the review step can send the request.
            if (step !== 1) {
              e.preventDefault()
              return
            }
            void handleSubmit(onSubmit)(e)
          }}
          noValidate
          className="mt-10"
        >
          {error && (
            <div
              role="alert"
              className="mb-8 rounded-2xl bg-danger-soft px-5 py-4 ring-1 ring-danger/20"
            >
              <p className="text-sm font-medium text-danger">{error.message}</p>
              {(error.kind === 'uncertain' ||
                ['stale-cart', 'inventory', 'cart'].includes(error.kind)) && (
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
              )}
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 space-y-10 lg:col-span-8">
              {step === 0 ? (
                <section aria-labelledby="co-address">
                  <h2
                    id="co-address"
                    ref={stepHeading}
                    tabIndex={-1}
                    className="text-title font-semibold text-forest outline-none"
                  >
                    Where should it be delivered?
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Every seller in this checkout receives the same delivery address.
                  </p>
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
              ) : (
                <>
                  <section aria-labelledby="co-review">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h2
                        id="co-review"
                        ref={stepHeading}
                        tabIndex={-1}
                        className="text-title font-semibold text-forest outline-none"
                      >
                        Review your order requests
                      </h2>
                      <Link to="/cart" className="text-sm font-medium text-forest underline">
                        Change in cart
                      </Link>
                    </div>

                    {selectedAddress && (
                      <div className="mt-5 flex items-start gap-4 rounded-3xl bg-mist p-5">
                        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-paper text-forest shadow-card">
                          <MapPin aria-hidden className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1 text-sm">
                          <p className="text-xs text-ink-muted">Delivering to</p>
                          <p className="mt-0.5 font-semibold text-forest [overflow-wrap:anywhere]">
                            {selectedAddress.full_name}
                            <span className="font-normal text-ink-muted">
                              {' '}
                              · {selectedAddress.phone}
                            </span>
                          </p>
                          <p className="mt-1 text-charcoal [overflow-wrap:anywhere]">
                            {selectedAddress.address_line_1}
                            {selectedAddress.address_line_2 &&
                              `, ${selectedAddress.address_line_2}`}
                            , {selectedAddress.city}, {selectedAddress.state}{' '}
                            {selectedAddress.postal_code}, {selectedAddress.country}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={pending}
                          onClick={() => goTo(0)}
                        >
                          Change
                        </Button>
                      </div>
                    )}

                    <div className="mt-5">
                      <CheckoutOrderReview cart={cart} />
                    </div>
                  </section>

                  <section aria-label="Notes for the sellers">
                    <fieldset
                      disabled={pending}
                      className="rounded-3xl bg-paper p-5 shadow-card ring-1 ring-line"
                    >
                      <CheckoutNotes
                        length={notesLength}
                        error={formState.errors.notes?.message}
                        {...register('notes')}
                      />
                    </fieldset>
                  </section>
                </>
              )}
            </div>

            <div className="lg:col-span-4">
              <aside
                aria-label="Order summary"
                className="rounded-3xl bg-paper p-6 shadow-lift ring-1 ring-line lg:sticky lg:top-36"
              >
                <h2 className="text-title font-semibold text-forest">Summary</h2>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Products</dt>
                    <dd className="font-medium text-forest tabular-nums">{cart.total_items}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">
                      {cart.seller_groups.length === 1 ? 'Order request' : 'Order requests'}
                    </dt>
                    <dd className="font-medium text-forest tabular-nums">
                      {cart.seller_groups.length}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-line pt-4">
                    <dt className="font-semibold text-forest">Total</dt>
                    <dd className="text-2xl font-semibold tracking-tight text-forest tabular-nums">
                      {cart.total_amount === null ? (
                        <span className="text-base">Price on request</span>
                      ) : (
                        formatPrice(cart.total_amount)
                      )}
                    </dd>
                  </div>
                </dl>
                {cart.total_amount === null && (
                  <p className="mt-3 text-xs text-ink-muted">
                    Some items are priced on request, so a total can’t be calculated.
                  </p>
                )}
                {cart.seller_groups.length > 1 && (
                  <p className="mt-3 text-xs text-ink-muted">
                    One separate order request is sent to each seller.
                  </p>
                )}

                {/* Distinct keys: reusing one DOM button whose type flips to "submit" during the
                    click would let the browser submit the form on that same click. */}
                {step === 0 ? (
                  <Button
                    key="continue"
                    type="button"
                    size="lg"
                    className="mt-6 w-full"
                    disabled={noAddresses}
                    onClick={() => goTo(1)}
                  >
                    Continue to review <ArrowRight aria-hidden className="size-4" />
                  </Button>
                ) : (
                  <Button
                    key="submit"
                    type="submit"
                    size="lg"
                    className="mt-6 w-full"
                    disabled={pending || preparing || uncertain || cooldown > 0 || noAddresses}
                  >
                    {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
                    {pending
                      ? 'Placing request…'
                      : cooldown > 0
                        ? `Try again in ${cooldown}s`
                        : 'Place order request'}
                  </Button>
                )}
                {uncertain && (
                  <p className="mt-3 text-sm text-ink-muted">
                    Check your cart before trying again.
                  </p>
                )}
                <p className="mt-5 flex gap-2 border-t border-line pt-5 text-xs leading-relaxed text-ink-muted">
                  <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-forest" />
                  No payment is collected on Marto. Payment is arranged directly with each seller.
                </p>
              </aside>
            </div>
          </div>
        </form>
      )}
    </Container>
  )
}
