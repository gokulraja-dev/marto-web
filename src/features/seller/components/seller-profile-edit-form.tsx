import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage, getFieldErrors } from '@/lib/errors'
import { useUpdateSellerProfile } from '../api/use-seller-profile'
import {
  newSellerProfileDefaults,
  sellerProfileSchema,
  toFormValues,
  toUpdatePayload,
  type SellerProfileFormValues,
} from '../schemas'
import type { SellerProfile } from '../types'
import { SellerProfileFields } from './seller-profile-fields'

interface Props {
  profile: SellerProfile
  onSaved: () => void
  onCancel: () => void
  /** Nothing differs from the saved profile, so no request was sent. */
  onUnchanged: () => void
}

/** Edits the profile with `PATCH /sellers/me`, sending only the fields that changed. */
export function SellerProfileEditForm({ profile, onSaved, onCancel, onUnchanged }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<SellerProfileFormValues>({
    resolver: zodResolver(sellerProfileSchema),
    defaultValues: toFormValues(profile),
  })
  const update = useUpdateSellerProfile()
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
    const payload = toUpdatePayload(values, profile)
    if (Object.keys(payload).length === 0) return onUnchanged()
    submitting.current = true
    update.mutate(payload, {
      onSuccess: () => {
        submitting.current = false
        onSaved()
      },
      onError: fail,
    })
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      noValidate
      aria-label="Edit business information"
    >
      <SellerProfileFields
        register={register}
        errors={errors}
        disabled={update.isPending}
        nameHint="Changing the business name also changes your store’s web address."
      />

      {errors.root && (
        <p role="alert" className="mt-5 text-sm text-danger">
          {errors.root.message}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <Button type="submit" variant="primary" disabled={update.isPending}>
          {update.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Save changes
        </Button>
        <Button type="button" variant="outline" disabled={update.isPending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
