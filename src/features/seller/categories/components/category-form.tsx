import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/ui/text-field'
import { getErrorStatus } from '@/lib/errors'
import { useCreateCategory, useUpdateCategory } from '../api/use-categories'
import { mapCategoryFormError } from '../errors'
import {
  categoryCreateSchema,
  categoryEditSchema,
  newCategoryDefaults,
  toCreatePayload,
  toEditValues,
  toUpdatePayload,
  type CategoryCreateValues,
} from '../schemas'
import type { Category, Domain } from '../types'
import { DomainSelect } from './domain-select'

interface Props {
  /** Present → edit that category (domain is fixed); absent → create. */
  category?: Category
  domains: Domain[]
  /** The domain of the category being edited, for display (may no longer be in `domains`). */
  domainName?: string
  onDone: (message: string) => void
  onCancel: () => void
  /** Editing only: nothing differs from the saved category, so no request was sent. */
  onUnchanged?: () => void
  /** Editing only: the category no longer exists (404). */
  onStale?: (message: string) => void
}

export function CategoryForm({
  category,
  domains,
  domainName,
  onDone,
  onCancel,
  onUnchanged,
  onStale,
}: Props) {
  const isEdit = Boolean(category)
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<CategoryCreateValues>({
    // The edit form has no domain field, so it validates with the edit schema.
    resolver: zodResolver(isEdit ? categoryEditSchema : categoryCreateSchema) as never,
    defaultValues: category
      ? { ...newCategoryDefaults, ...toEditValues(category) }
      : newCategoryDefaults,
  })
  const submitting = useRef(false)
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const pending = create.isPending || update.isPending
  const noDomains = !isEdit && domains.length === 0

  useEffect(() => setFocus(isEdit ? 'name' : 'domain_id'), [isEdit, setFocus])

  function fail(error: unknown) {
    submitting.current = false
    if (isEdit && getErrorStatus(error) === 404) {
      return onStale?.('This category no longer exists. The list was refreshed.')
    }
    const { field, message } = mapCategoryFormError(error)
    setError(field ?? 'root', { message })
  }

  function onSubmit(values: CategoryCreateValues) {
    if (submitting.current) return
    if (category) {
      const payload = toUpdatePayload(values, category)
      if (Object.keys(payload).length === 0) return onUnchanged?.()
      submitting.current = true
      update.mutate(
        { id: category.id, payload },
        {
          onSuccess: () => {
            submitting.current = false
            onDone('Category updated.')
          },
          onError: fail,
        },
      )
    } else {
      submitting.current = true
      create.mutate(toCreatePayload(values), {
        onSuccess: () => {
          submitting.current = false
          onDone('Category created.')
        },
        onError: fail,
      })
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      noValidate
      aria-label={isEdit ? 'Edit category' : 'Create category'}
      className="border border-line bg-white p-5 sm:p-6"
    >
      <h2 className="text-lg font-semibold text-forest">
        {isEdit ? 'Edit category' : 'Create category'}
      </h2>
      <fieldset disabled={pending} className="mt-5 grid gap-5">
        {isEdit ? (
          <div>
            <p className="text-sm font-medium text-forest">Domain</p>
            <p className="mt-1 text-charcoal">{domainName ?? 'Unavailable domain'}</p>
            <p className="mt-1 text-sm text-ink-muted">A category’s domain can’t be changed.</p>
          </div>
        ) : noDomains ? (
          <p role="alert" className="border border-line bg-sage/40 px-4 py-3 text-sm text-forest">
            No domains are available right now, so a category can’t be created. Domains are managed
            by Marto; please try again later.
          </p>
        ) : (
          <DomainSelect
            domains={domains}
            error={errors.domain_id?.message}
            {...register('domain_id')}
          />
        )}
        <TextField
          label="Category name"
          hint="Names are unique within a domain for your store."
          error={errors.name?.message}
          {...register('name')}
        />
        <div>
          <label htmlFor="category-description" className="block text-sm font-medium text-forest">
            Description (optional)
          </label>
          <textarea
            id="category-description"
            rows={3}
            className="mt-2 w-full border border-line bg-white px-4 py-3 text-base transition-colors hover:border-forest/50 focus:border-forest"
            {...register('description')}
          />
        </div>
      </fieldset>

      {errors.root && (
        <p role="alert" className="mt-5 text-sm text-danger">
          {errors.root.message}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <Button type="submit" variant="primary" disabled={pending || noDomains}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {isEdit ? 'Save changes' : 'Create category'}
        </Button>
        <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
