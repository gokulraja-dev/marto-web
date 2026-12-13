import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { TextField } from '@/components/ui/text-field'
import type { SellerProfileFormValues } from '../schemas'

interface Props {
  register: UseFormRegister<SellerProfileFormValues>
  errors: FieldErrors<SellerProfileFormValues>
  disabled?: boolean
  /** Shown under the business name (e.g. a warning that renaming changes the store address). */
  nameHint?: string
}

/** The business-information inputs, shared by the onboarding and edit forms. */
export function SellerProfileFields({ register, errors, disabled, nameHint }: Props) {
  const f = (name: keyof SellerProfileFormValues) => ({
    ...register(name),
    error: errors[name]?.message,
  })

  return (
    <fieldset disabled={disabled} className="grid gap-5 sm:grid-cols-2">
      <legend className="sr-only">Business information</legend>
      <TextField
        label="Business name"
        autoComplete="organization"
        hint={nameHint}
        className="sm:col-span-2"
        {...f('business_name')}
      />
      <div className="sm:col-span-2">
        <label htmlFor="seller-description" className="block text-sm font-medium text-forest">
          Description (optional)
        </label>
        <textarea
          id="seller-description"
          rows={4}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? 'seller-description-error' : undefined}
          className={`mt-2 w-full border bg-white px-4 py-3 text-base transition-colors focus:border-forest ${errors.description ? 'border-danger' : 'border-line hover:border-forest/50'}`}
          {...register('description')}
        />
        {errors.description && (
          <p id="seller-description-error" role="alert" className="mt-1.5 text-sm text-danger">
            {errors.description.message}
          </p>
        )}
      </div>
      <TextField
        label="Business phone (optional)"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        {...f('phone')}
      />
      <TextField
        label="Business email (optional)"
        type="email"
        autoComplete="email"
        {...f('email')}
      />
      <TextField
        label="Address (optional)"
        autoComplete="street-address"
        className="sm:col-span-2"
        {...f('address')}
      />
      <TextField label="City (optional)" autoComplete="address-level2" {...f('city')} />
      <TextField label="State (optional)" autoComplete="address-level1" {...f('state')} />
      <TextField label="Country (optional)" autoComplete="country-name" {...f('country')} />
      <TextField label="Postal code (optional)" autoComplete="postal-code" {...f('postal_code')} />
    </fieldset>
  )
}
