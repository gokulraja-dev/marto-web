import { useEffect, useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import type { Category } from '../../categories/types'
import { useCreateProduct, useUpdateProduct } from '../api/use-products'
import { mapProductFormError } from '../errors'
import {
  newProductDefaults,
  productCreateSchema,
  productEditSchema,
  toCreatePayload,
  toEditValues,
  toUpdatePayload,
  type ProductCreateValues,
} from '../schemas'
import type { Product } from '../types'

interface Props {
  /** Present → edit that product (inventory is managed separately); absent → create. */
  product?: Product
  categories: Category[]
  onCreated?: (product: Product) => void
  onSaved?: () => void
  onCancel?: () => void
  /** Editing only: nothing differs from the saved product, so no request was sent. */
  onUnchanged?: () => void
  /** Editing only: the product no longer exists (404). */
  onStale?: () => void
}

const radio = 'size-4 accent-[var(--color-forest)]'

export function ProductForm({
  product,
  categories,
  onCreated,
  onSaved,
  onCancel,
  onUnchanged,
  onStale,
}: Props) {
  const isEdit = Boolean(product)
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors },
  } = useForm<ProductCreateValues>({
    // The edit form has no inventory fields, so it validates with the edit schema.
    resolver: zodResolver(isEdit ? productEditSchema : productCreateSchema) as never,
    defaultValues: product
      ? { ...newProductDefaults, ...toEditValues(product) }
      : newProductDefaults,
  })
  const submitting = useRef(false)
  const create = useCreateProduct()
  const update = useUpdateProduct()
  const pending = create.isPending || update.isPending
  const priceMode = useWatch({ control, name: 'price_mode' })
  const inventoryMode = useWatch({ control, name: 'inventory_mode' })

  // Active categories only; keep the product's current category visible even if it is inactive.
  const choices = categories.filter((c) => c.is_active || c.id === product?.category_id)
  const noActive = !categories.some((c) => c.is_active)
  const blocked = !isEdit && noActive

  useEffect(() => setFocus(isEdit ? 'name' : 'category_id'), [isEdit, setFocus])

  function fail(error: unknown) {
    submitting.current = false
    if (
      isEdit &&
      getErrorStatus(error) === 404 &&
      /product not found/i.test(getErrorMessage(error))
    ) {
      return onStale?.()
    }
    for (const { field, message } of mapProductFormError(error)) {
      setError(field ?? 'root', { message })
    }
  }

  function onSubmit(values: ProductCreateValues) {
    if (submitting.current) return
    if (product) {
      const payload = toUpdatePayload(values, product)
      if (Object.keys(payload).length === 0) return onUnchanged?.()
      submitting.current = true
      update.mutate(
        { id: product.id, payload },
        {
          onSuccess: () => {
            submitting.current = false
            onSaved?.()
          },
          onError: fail,
        },
      )
    } else {
      submitting.current = true
      create.mutate(toCreatePayload(values), {
        onSuccess: (created) => {
          submitting.current = false
          onCreated?.(created)
        },
        onError: fail,
      })
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      noValidate
      aria-label={isEdit ? 'Edit product' : 'Create product'}
    >
      <fieldset disabled={pending} className="grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">Product details</legend>

        <div className="sm:col-span-2">
          <label htmlFor="product-category" className="block text-sm font-medium text-forest">
            Category
          </label>
          {blocked ? (
            <p
              role="alert"
              className="mt-2 border border-line bg-sage/40 px-4 py-3 text-sm text-forest"
            >
              You need an active category first.{' '}
              <Link to="/seller/categories" className="font-medium underline">
                Create or activate a category
              </Link>
            </p>
          ) : (
            <select
              id="product-category"
              aria-invalid={errors.category_id ? true : undefined}
              aria-describedby={errors.category_id ? 'product-category-error' : undefined}
              className={`mt-2 h-12 w-full border bg-white px-3 text-base transition-colors focus:border-forest ${errors.category_id ? 'border-danger' : 'border-line hover:border-forest/50'}`}
              {...register('category_id')}
            >
              <option value="">Choose a category…</option>
              {choices.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.is_active ? '' : ' (inactive)'}
                </option>
              ))}
            </select>
          )}
          {errors.category_id && (
            <p id="product-category-error" role="alert" className="mt-1.5 text-sm text-danger">
              {errors.category_id.message}
            </p>
          )}
          {isEdit && noActive && (
            <p className="mt-1.5 text-sm text-ink-muted">
              None of your categories are active, so the category can’t be changed.
            </p>
          )}
        </div>

        <TextField
          label="Product name"
          className="sm:col-span-2"
          error={errors.name?.message}
          {...register('name')}
        />

        <div className="sm:col-span-2">
          <label htmlFor="product-description" className="block text-sm font-medium text-forest">
            Description (optional)
          </label>
          <textarea
            id="product-description"
            rows={4}
            className="mt-2 w-full border border-line bg-white px-4 py-3 text-base transition-colors hover:border-forest/50 focus:border-forest"
            {...register('description')}
          />
        </div>

        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-medium text-forest">Price</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" value="priced" className={radio} {...register('price_mode')} />
              Set a price
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" value="request" className={radio} {...register('price_mode')} />
              Price on request
            </label>
          </div>
          {priceMode === 'priced' ? (
            <TextField
              label="Price (INR)"
              inputMode="decimal"
              className="mt-3 max-w-xs"
              error={errors.price?.message}
              {...register('price')}
            />
          ) : (
            <p className="mt-2 text-sm text-ink-muted">
              Buyers will see “Price on request”. No price is stored (this is not a price of 0).
            </p>
          )}
        </fieldset>

        <TextField
          label="Unit"
          hint="e.g. kg, piece, litre"
          error={errors.unit?.message}
          {...register('unit')}
        />
        <TextField
          label="Minimum order quantity"
          inputMode="decimal"
          error={errors.minimum_order_quantity?.message}
          {...register('minimum_order_quantity')}
        />

        {!isEdit && (
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium text-forest">Inventory</legend>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  value="tracked"
                  className={radio}
                  {...register('inventory_mode')}
                />
                Track stock
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  value="untracked"
                  className={radio}
                  {...register('inventory_mode')}
                />
                Don’t track stock
              </label>
            </div>
            {inventoryMode === 'tracked' ? (
              <TextField
                label="Starting stock"
                inputMode="decimal"
                hint="0 is allowed. Orders can’t exceed the sellable stock."
                className="mt-3 max-w-xs"
                error={errors.available_stock?.message}
                {...register('available_stock')}
              />
            ) : (
              <p className="mt-2 text-sm text-ink-muted">
                Untracked inventory enforces no stock limit: buyers can order any quantity. This is
                not the same as having 0 in stock. It can’t be switched to tracked later.
              </p>
            )}
          </fieldset>
        )}
      </fieldset>

      {errors.root && (
        <p role="alert" className="mt-5 text-sm text-danger">
          {errors.root.message}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <Button type="submit" variant="primary" disabled={pending || blocked}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {isEdit ? 'Save changes' : 'Create product'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
