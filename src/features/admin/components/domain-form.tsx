import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { getErrorMessage, getErrorStatus, getFieldErrors } from '@/lib/errors'
import { domainSchema, newDomainDefaults, toDomainValues, type DomainValues } from '../schemas'
import type { AdminDomain } from '../types'

interface Props {
  /** Present → editing this domain. */
  domain?: AdminDomain
  submitLabel: string
  pending: boolean
  onSubmit: (values: DomainValues) => Promise<void>
  onCancel?: () => void
}

/** Name + description. Server errors (duplicate name = 409, invalid slug = 422) land on the field. */
export function DomainForm({ domain, submitLabel, pending, onSubmit, onCancel }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<DomainValues>({
    resolver: zodResolver(domainSchema),
    defaultValues: domain ? toDomainValues(domain) : newDomainDefaults,
  })
  const busy = useRef(false)

  async function submit(values: DomainValues) {
    if (busy.current) return
    busy.current = true
    try {
      await onSubmit(values)
    } catch (err) {
      const status = getErrorStatus(err)
      const fields = getFieldErrors(err)
      if (status === 409) setError('name', { message: 'A domain with this name already exists.' })
      else if (fields.name) setError('name', { message: fields.name })
      else if (fields.description) setError('description', { message: fields.description })
      else if (status === 422) setError('name', { message: getErrorMessage(err) })
      else setError('root', { message: getErrorMessage(err) })
    } finally {
      busy.current = false
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(submit)(e)} noValidate className="space-y-5">
      <TextField
        label="Domain name"
        autoComplete="off"
        error={errors.name?.message}
        hint="Shown to buyers and sellers. The URL slug is generated from it."
        {...register('name')}
      />
      <div>
        <label htmlFor="domain-description" className="block text-sm font-medium text-forest">
          Description (optional)
        </label>
        <textarea
          id="domain-description"
          rows={4}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? 'domain-description-error' : undefined}
          className={`field mt-2 w-full px-4 py-3 text-base ${errors.description ? 'border-danger' : ''}`}
          {...register('description')}
        />
        {errors.description && (
          <p id="domain-description-error" role="alert" className="mt-1.5 text-sm text-danger">
            {errors.description.message}
          </p>
        )}
      </div>
      {errors.root && (
        <p
          role="alert"
          className="rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {errors.root.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending || (Boolean(domain) && !isDirty)}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" disabled={pending} onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
