import { useEffect, useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { getErrorMessage, getErrorStatus, getFieldErrors } from '@/lib/errors'
import { useCreateAddress, useUpdateAddress } from '../api/use-addresses'
import {
  addressSchema,
  newAddressDefaults,
  toFormValues,
  toPayload,
  type AddressFormValues,
} from '../schemas'
import type { Address } from '../types'
import { AddressTypeSelect } from './address-type-select'

interface Props {
  /** Present → edit that address; absent → create. */
  address?: Address
  onDone: (message: string) => void
  onCancel: () => void
  /** The address no longer exists (404 on save). */
  onStale: (message: string) => void
}

export function AddressForm({ address, onDone, onCancel, onStale }: Props) {
  const isEdit = Boolean(address)
  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: address ? toFormValues(address) : newAddressDefaults,
  })
  const saving = useRef(false)
  const create = useCreateAddress()
  const update = useUpdateAddress({
    onError: (e) => {
      if (getErrorStatus(e) === 404)
        onStale('This address no longer exists. The list was refreshed.')
    },
  })
  const pending = create.isPending || update.isPending

  useEffect(() => setFocus('full_name'), [setFocus])

  function fail(error: unknown) {
    saving.current = false
    if (getErrorStatus(error) === 404) return
    const fields = getFieldErrors(error)
    const known = Object.entries(fields).filter(([k]) => k in newAddressDefaults)
    for (const [k, msg] of known) setError(k as keyof AddressFormValues, { message: msg })
    if (known.length === 0) setError('root', { message: getErrorMessage(error) })
  }

  function onSubmit(values: AddressFormValues) {
    if (saving.current) return
    saving.current = true
    const payload = toPayload(values)
    if (address) {
      update.mutate(
        { id: address.id, payload },
        { onSuccess: () => onDone('Address updated.'), onError: fail },
      )
    } else {
      create.mutate(payload, { onSuccess: () => onDone('Address added.'), onError: fail })
    }
  }

  const f = (name: keyof AddressFormValues) => ({ ...register(name), error: errors[name]?.message })

  return (
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      noValidate
      aria-label={isEdit ? 'Edit address' : 'Add address'}
      className="rounded-3xl bg-paper p-5 shadow-lift ring-2 ring-forest/80 sm:p-7"
    >
      <h2 className="text-title font-semibold text-forest">
        {isEdit ? 'Edit address' : 'Add a new address'}
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Sellers see this address on the order requests you send with it.
      </p>
      <fieldset disabled={pending} className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <TextField
          label="Full name"
          autoComplete="name"
          className="sm:col-span-1"
          {...f('full_name')}
        />
        <TextField label="Phone" type="tel" inputMode="tel" autoComplete="tel" {...f('phone')} />
        <TextField
          label="Address line 1"
          autoComplete="address-line1"
          className="sm:col-span-2"
          {...f('address_line_1')}
        />
        <TextField
          label="Address line 2 (optional)"
          autoComplete="address-line2"
          className="sm:col-span-2"
          {...f('address_line_2')}
        />
        <TextField label="City" autoComplete="address-level2" {...f('city')} />
        <TextField label="State" autoComplete="address-level1" {...f('state')} />
        <TextField label="Country" autoComplete="country-name" {...f('country')} />
        <TextField label="Postal code" autoComplete="postal-code" {...f('postal_code')} />
        <TextField label="Landmark (optional)" className="sm:col-span-2" {...f('landmark')} />
        <div className="sm:col-span-2">
          <Controller
            control={control}
            name="address_type"
            render={({ field }) => (
              <AddressTypeSelect value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
      </fieldset>

      {errors.root && (
        <p role="alert" className="mt-5 text-sm text-danger">
          {errors.root.message}
        </p>
      )}

      <div className="mt-7 flex flex-wrap gap-3 border-t border-line pt-5">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {isEdit ? 'Save changes' : 'Save address'}
        </Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
