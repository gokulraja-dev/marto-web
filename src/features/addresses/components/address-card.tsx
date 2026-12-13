import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { useDeleteAddress, useSetDefaultAddress } from '../api/use-addresses'
import type { Address } from '../types'
import { DeleteAddressConfirm } from './delete-address-confirm'

const TYPE_LABEL = { HOME: 'Home', OFFICE: 'Office', OTHER: 'Other' } as const

interface Props {
  address: Address
  /** Edit is disabled while another form is open. */
  editDisabled: boolean
  onEdit: () => void
  notify: (message: string, kind: 'success' | 'error') => void
}

export function AddressCard({ address: a, editDisabled, onEdit, notify }: Props) {
  const [confirming, setConfirming] = useState(false)
  const busyRef = useRef(false) // synchronous guard against double clicks
  const stale = (e: unknown) => {
    busyRef.current = false
    return getErrorStatus(e) === 404
  }
  const remove = useDeleteAddress({
    onSuccess: () => {
      busyRef.current = false
      notify('Address deleted.', 'success')
    },
    onError: (e) =>
      notify(
        stale(e) ? 'This address was already deleted. The list was refreshed.' : getErrorMessage(e),
        'error',
      ),
  })
  const makeDefault = useSetDefaultAddress({
    onSuccess: () => {
      busyRef.current = false
      notify('Default address updated.', 'success')
    },
    onError: (e) =>
      notify(
        stale(e) ? 'This address no longer exists. The list was refreshed.' : getErrorMessage(e),
        'error',
      ),
  })
  const busy = remove.isPending || makeDefault.isPending

  function run(fn: () => void) {
    if (busyRef.current) return
    busyRef.current = true
    fn()
  }

  return (
    <li
      className="min-w-0 border border-line bg-white p-5 sm:p-6"
      aria-busy={busy}
      data-testid="address-card"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
          {TYPE_LABEL[a.address_type]}
        </span>
        {a.is_default && (
          <span className="bg-lime px-2 py-0.5 font-mono text-xs uppercase tracking-widest text-forest">
            Default
          </span>
        )}
      </div>
      <p className="mt-3 [overflow-wrap:anywhere] text-lg font-medium text-forest">{a.full_name}</p>
      <p className="mt-0.5 [overflow-wrap:anywhere] font-mono text-sm text-ink-muted">{a.phone}</p>
      <address className="mt-3 [overflow-wrap:anywhere] text-sm not-italic leading-relaxed text-charcoal">
        {a.address_line_1}
        <br />
        {a.address_line_2 && (
          <>
            {a.address_line_2}
            <br />
          </>
        )}
        {a.city}, {a.state} {a.postal_code}
        <br />
        {a.country}
        {a.landmark && (
          <>
            <br />
            <span className="text-ink-muted">Landmark: {a.landmark}</span>
          </>
        )}
      </address>

      {confirming ? (
        <DeleteAddressConfirm
          pending={remove.isPending}
          onCancel={() => setConfirming(false)}
          onConfirm={() => run(() => remove.mutate(a.id))}
        />
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            id={`edit-address-${a.id}`}
            variant="outline"
            size="sm"
            disabled={busy || editDisabled}
            onClick={onEdit}
          >
            Edit
          </Button>
          {!a.is_default && (
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => run(() => makeDefault.mutate(a.id))}
            >
              {makeDefault.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
              Make default
            </Button>
          )}
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => setConfirming(true)}>
            Delete
          </Button>
        </div>
      )}
    </li>
  )
}
