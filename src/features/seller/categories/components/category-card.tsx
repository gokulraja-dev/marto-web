import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { useDeleteCategory, useUpdateCategory } from '../api/use-categories'
import { DELETE_CONFLICT_MESSAGE } from '../errors'
import type { Category } from '../types'
import { CategoryStatusBadge } from './category-status-badge'

type Confirm = 'deactivate' | 'delete' | undefined

interface Props {
  category: Category
  /** Resolved from the domains list; undefined when that domain is no longer available. */
  domainName?: string
  /** Edit is disabled while another form is open. */
  editDisabled: boolean
  onEdit: () => void
  notify: (message: string, kind: 'success' | 'error') => void
}

export function CategoryCard({ category: c, domainName, editDisabled, onEdit, notify }: Props) {
  const [confirm, setConfirm] = useState<Confirm>()
  const [error, setError] = useState<string>()
  const busyRef = useRef(false) // synchronous guard against double clicks

  const toggle = useUpdateCategory({
    onSuccess: (updated) => {
      busyRef.current = false
      setConfirm(undefined)
      notify(updated.is_active ? 'Category activated.' : 'Category deactivated.', 'success')
    },
    onError: (e) => {
      busyRef.current = false
      setConfirm(undefined)
      setError(
        getErrorStatus(e) === 404
          ? 'This category no longer exists. The list was refreshed.'
          : getErrorMessage(e),
      )
    },
  })
  const remove = useDeleteCategory({
    onSuccess: () => {
      busyRef.current = false
      notify('Category deleted.', 'success')
    },
    onError: (e) => {
      busyRef.current = false
      setConfirm(undefined)
      const status = getErrorStatus(e)
      setError(
        status === 409
          ? DELETE_CONFLICT_MESSAGE
          : status === 404
            ? 'This category was already deleted. The list was refreshed.'
            : getErrorMessage(e),
      )
    },
  })
  const busy = toggle.isPending || remove.isPending

  function setActive(active: boolean) {
    if (busyRef.current) return
    busyRef.current = true
    setError(undefined)
    toggle.mutate({ id: c.id, payload: { is_active: active } })
  }

  function deleteIt() {
    if (busyRef.current) return
    busyRef.current = true
    setError(undefined)
    remove.mutate(c.id)
  }

  return (
    <li className="min-w-0 surface p-5 sm:p-6" aria-busy={busy}>
      <div className="flex flex-wrap items-center gap-2">
        <CategoryStatusBadge active={c.is_active} />
        <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
          Domain: {domainName ?? 'Unavailable'}
        </span>
      </div>
      <h3 className="mt-3 [overflow-wrap:anywhere] text-lg font-medium text-forest">{c.name}</h3>
      {c.description ? (
        <p className="mt-1 [overflow-wrap:anywhere] text-sm text-charcoal">{c.description}</p>
      ) : (
        <p className="mt-1 text-sm text-ink-muted">No description</p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-danger/40 bg-danger/5 px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      )}

      {confirm === 'deactivate' ? (
        <div
          role="group"
          aria-label="Confirm deactivating this category"
          className="mt-4 border-t border-line pt-4"
        >
          <p className="text-sm font-medium text-forest">Deactivate this category?</p>
          <p className="mt-1 text-sm text-ink-muted">
            Products in it stop appearing to buyers, and you can’t add new products to it, until you
            activate it again. Nothing is deleted.
          </p>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="sm" disabled={busy} onClick={() => setActive(false)}>
              {toggle.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
              Yes, deactivate
            </Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => setConfirm(undefined)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : confirm === 'delete' ? (
        <div
          role="group"
          aria-label="Confirm deleting this category"
          className="mt-4 border-t border-line pt-4"
        >
          <p className="text-sm font-medium text-forest">Delete this category permanently?</p>
          <p className="mt-1 text-sm text-ink-muted">
            This can’t be undone. A category that still has products can’t be deleted.
          </p>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="sm" disabled={busy} onClick={deleteIt}>
              {remove.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
              Yes, delete
            </Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => setConfirm(undefined)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            id={`edit-category-${c.id}`}
            variant="outline"
            size="sm"
            disabled={busy || editDisabled}
            onClick={onEdit}
          >
            Edit
          </Button>
          {c.is_active ? (
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => {
                setError(undefined)
                setConfirm('deactivate')
              }}
            >
              Deactivate
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => setActive(true)}>
              {toggle.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
              Activate
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => {
              setError(undefined)
              setConfirm('delete')
            }}
          >
            Delete
          </Button>
        </div>
      )}
    </li>
  )
}
