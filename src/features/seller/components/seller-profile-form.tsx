import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage, getFieldErrors } from '@/lib/errors'
import { useCreateSellerProfile } from '../api/use-seller-profile'
import {
  newSellerProfileDefaults,
  sellerProfileSchema,
  toPayload,
  type SellerProfileFormValues,
} from '../schemas'
import { SellerProfileFields } from './seller-profile-fields'

/** Onboarding form: creates the profile. Editing an existing profile is `SellerProfileEditForm`. */
export function SellerProfileForm({ onCreated }: { onCreated: () => void }) {
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<SellerProfileFormValues>({
    resolver: zodResolver(sellerProfileSchema),
    defaultValues: newSellerProfileDefaults,
  })
  const create = useCreateSellerProfile()
  const submitting = useRef(false)

  useEffect(() => setFocus('business_name'), [setFocus])

  function fail(error: unknown) {
    submitting.current = false
    const known = Object.entries(getFieldErrors(error)).filter(
      ([k]) => k in newSellerProfileDefaults,
    )
    for (const [k, msg] of known) setError(k as keyof SellerProfileFormValues, { message: msg })
    if (known.length === 0) setError('root', { message: getErrorMessage(error) })
  }

  function onSubmit(values: SellerProfileFormValues) {
    if (submitting.current) return
    submitting.current = true
    create.mutate(toPayload(values), { onSuccess: onCreated, onError: fail })
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      noValidate
      aria-label="Store profile"
      className="border border-line bg-white p-5 sm:p-8"
    >
      <SellerProfileFields register={register} errors={errors} disabled={create.isPending} />

      {errors.root && (
        <p role="alert" className="mt-5 text-sm text-danger">
          {errors.root.message}
        </p>
      )}

      <div className="mt-6">
        <Button type="submit" variant="primary" disabled={create.isPending}>
          {create.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Create store profile
        </Button>
      </div>
    </form>
  )
}
