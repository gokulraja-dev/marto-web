import { useRef, useState } from 'react'
import { Building2, Home, Loader2, MapPin, Pencil, Phone, Star, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { cn } from '@/lib/cn'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { useDeleteAddress, useSetDefaultAddress } from '../api/use-addresses'
import type { Address } from '../types'

const TYPE = {
  HOME: { label: 'Home', icon: Home },
  OFFICE: { label: 'Office', icon: Building2 },
  OTHER: { label: 'Other', icon: MapPin },
} as const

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
    onError: (e) => {
      setConfirming(false)
      notify(
        stale(e) ? 'This address was already deleted. The list was refreshed.' : getErrorMessage(e),
        'error',
      )
    },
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
  const { label, icon: Icon } = TYPE[a.address_type]

  function run(fn: () => void) {
    if (busyRef.current) return
    busyRef.current = true
    fn()
  }

  return (
    <li
      className={cn(
        'flex min-w-0 flex-col rounded-3xl bg-paper p-5 transition sm:p-6',
        a.is_default ? 'shadow-lift ring-2 ring-forest' : 'shadow-card ring-1 ring-line',
      )}
      aria-busy={busy}
      data-testid="address-card"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          <span
            className={cn(
              'grid size-10 place-items-center rounded-2xl',
              a.is_default ? 'bg-forest text-lime' : 'bg-mist text-forest',
            )}
          >
            <Icon aria-hidden className="size-5" />
          </span>
          <span className="font-semibold text-forest">{label}</span>
        </span>
        {a.is_default && (
          <Badge tone="lime" dot>
            Default
          </Badge>
        )}
      </div>

      <p className="mt-5 text-lg font-semibold text-forest [overflow-wrap:anywhere]">
        {a.full_name}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted tabular-nums [overflow-wrap:anywhere]">
        <Phone aria-hidden className="size-3.5 shrink-0 text-ink-subtle" /> {a.phone}
      </p>
      <address className="mt-3 mb-5 text-sm leading-relaxed text-charcoal not-italic [overflow-wrap:anywhere]">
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

      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <Button
          id={`edit-address-${a.id}`}
          variant="secondary"
          size="sm"
          disabled={busy || editDisabled}
          onClick={onEdit}
        >
          <Pencil aria-hidden className="size-3.5" /> Edit
        </Button>
        {!a.is_default && (
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => run(() => makeDefault.mutate(a.id))}
          >
            {makeDefault.isPending ? (
              <Loader2 aria-hidden className="size-3.5 animate-spin" />
            ) : (
              <Star aria-hidden className="size-3.5" />
            )}
            Make default
          </Button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirming(true)}
          aria-label={`Delete address for ${a.full_name}`}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-danger transition-colors hover:bg-danger-soft disabled:pointer-events-none disabled:opacity-50"
        >
          <Trash2 aria-hidden className="size-3.5" /> Delete
        </button>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => run(() => remove.mutate(a.id))}
        title="Delete this address?"
        description={
          <>
            {a.full_name}, {a.address_line_1}, {a.city}. Past orders keep their own copy of the
            delivery details.
          </>
        }
        confirmLabel="Delete address"
        pending={remove.isPending}
      />
    </li>
  )
}
