import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { buttonStyles } from '@/components/ui/button-styles'
import { getErrorMessage } from '@/lib/errors'
import { formatQuantity, roundQuantity } from '@/lib/format'
import { useAuthStore } from '@/stores/auth-store'
import { useAddToCart, useCart } from '../api/use-cart'
import { quantitySchema, quantityStep } from '../quantity'
import { QuantityStepper } from './quantity-stepper'

export interface AddToCartProduct {
  id: number
  unit: string | null
  minimum_order_quantity: number
  available_stock: number | null
}

function BuyerAddToCart({ product }: { product: AddToCartProduct }) {
  const unit = product.unit ?? ''
  const min = product.minimum_order_quantity
  const max = product.available_stock
  const step = quantityStep(min)

  const add = useAddToCart()
  const { data: cart } = useCart()
  const inCart = cart?.items.find((i) => i.product_id === product.id)

  const schema = z.object({ quantity: quantitySchema({ min, max, unit }) })
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    control,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { quantity: min }, // Quantity starts at the minimum order quantity.
  })

  const quantity = useWatch({ control, name: 'quantity' })

  if (max !== null && max < min) {
    return (
      <Button size="lg" className="w-full" disabled>
        {max <= 0 ? 'Out of stock' : 'Less than the minimum order is in stock'}
      </Button>
    )
  }

  function step_(direction: 1 | -1) {
    const current = Number(getValues('quantity'))
    const base = Number.isFinite(current) ? current : min
    setValue('quantity', Math.max(min, roundQuantity(base + direction * step)), {
      shouldValidate: true,
    })
    add.reset()
  }

  const { onChange, ...quantityField } = register('quantity', { valueAsNumber: true })

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ quantity }) => {
        if (!add.isPending) add.mutate({ product_id: product.id, quantity })
      })}
    >
      <p className="text-sm font-medium text-forest">Quantity</p>
      <QuantityStepper
        className="mt-3"
        label="quantity"
        unit={unit}
        disabled={add.isPending}
        invalid={!!errors.quantity}
        minusDisabled={!(Number(quantity) > min)}
        onStep={step_}
        inputProps={{
          ...quantityField,
          onChange: (e) => {
            add.reset()
            return onChange(e)
          },
          'aria-describedby': 'quantity-msg',
        }}
      />
      <div id="quantity-msg" className="mt-2 min-h-5 text-sm">
        {errors.quantity ? (
          <p role="alert" className="text-danger">
            {errors.quantity.message}
          </p>
        ) : (
          <p className="text-ink-muted">
            Minimum order {formatQuantity(min)}
            {unit && ` ${unit}`}
            {max !== null && ` · ${formatQuantity(max)}${unit && ` ${unit}`} available`}
          </p>
        )}
      </div>

      {inCart && (
        <p className="mt-3 text-sm text-ink-muted">
          You already have {formatQuantity(inCart.quantity)}
          {unit && ` ${unit}`} in your cart. Adding increases it.
        </p>
      )}

      <Button type="submit" size="lg" className="mt-5 w-full" disabled={add.isPending}>
        {add.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        {add.isPending ? 'Adding…' : 'Add to cart'}
      </Button>

      <div aria-live="polite" className="mt-3 min-h-6 text-sm">
        {add.isError && (
          <p role="alert" className="text-danger">
            {getErrorMessage(add.error)}
          </p>
        )}
        {add.isSuccess && (
          <p className="text-forest">
            Added to your cart.{' '}
            <Link to="/cart" className="font-medium underline underline-offset-4">
              View cart
            </Link>
          </p>
        )}
      </div>
    </form>
  )
}

/** Add-to-cart control for the product page. Adapts to who is looking at it. */
export function AddToCart({ product }: { product: AddToCartProduct }) {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (status === 'initializing')
    return <div aria-hidden className="h-32 animate-pulse rounded-lg bg-sage" />

  if (status === 'anonymous' || !user) {
    return (
      <div>
        <Link
          to="/login"
          state={{ from: location.pathname + location.search }}
          className={`${buttonStyles({ size: 'lg' })} w-full`}
        >
          Sign in to add to cart
        </Link>
        <p className="mt-3 text-sm text-ink-muted">
          New here?{' '}
          <Link to="/register" className="font-medium text-forest underline underline-offset-4">
            Create a buyer account
          </Link>
        </p>
      </div>
    )
  }

  if (user.role !== 'BUYER') {
    return (
      <p className="rounded-xl border border-dashed border-forest/25 bg-sage/30 p-4 text-sm text-ink-muted">
        Carts are for buyer accounts. You’re signed in as a {user.role.toLowerCase()}.
      </p>
    )
  }

  // Remount when the product changes so the form restarts at that product's minimum.
  return <BuyerAddToCart key={product.id} product={product} />
}
