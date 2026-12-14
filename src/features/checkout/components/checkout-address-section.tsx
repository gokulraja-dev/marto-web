import { Link } from 'react-router-dom'
import type { UseQueryResult } from '@tanstack/react-query'
import { buttonStyles } from '@/components/ui/button-styles'
import { EmptyState } from '@/components/ui/empty-state'
import type { Address } from '@/features/addresses'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'

const TYPE_LABEL = { HOME: 'Home', OFFICE: 'Office', OTHER: 'Other' } as const

interface Props {
  query: UseQueryResult<Address[]>
  selectedId: number | null
  onSelect: (id: number) => void
  disabled: boolean
  /** Shown under the list, e.g. "choose an address". */
  error?: string
}

export function CheckoutAddressSection({ query, selectedId, onSelect, disabled, error }: Props) {
  const { data: addresses, isPending, isError, refetch } = query

  if (isPending) return <div aria-hidden className="h-40 animate-pulse rounded-lg bg-sage" />
  if (isError) {
    return (
      <EmptyState title="Couldn’t load your addresses" alert>
        {getErrorMessage(query.error)}{' '}
        <button
          type="button"
          onClick={() => refetch()}
          className="font-medium text-forest underline"
        >
          Try again
        </button>
      </EmptyState>
    )
  }
  if (addresses.length === 0) {
    return (
      <EmptyState title="You have no saved addresses">
        Add a delivery address to place your order request.
        <div>
          <Link to="/account/addresses" className={`${buttonStyles({ variant: 'accent' })} mt-4`}>
            Add an address
          </Link>
        </div>
      </EmptyState>
    )
  }

  return (
    <fieldset disabled={disabled} aria-describedby={error ? 'address-error' : undefined}>
      <legend className="sr-only">Delivery address</legend>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {addresses.map((a) => {
          const selected = a.id === selectedId
          return (
            <label
              key={a.id}
              className={cn(
                'block min-w-0 cursor-pointer rounded-2xl border bg-white p-5 shadow-card transition duration-200',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest',
                selected
                  ? 'border-forest bg-sage/30 ring-1 ring-forest'
                  : 'border-line hover:border-forest/40 hover:shadow-lift',
              )}
            >
              <input
                type="radio"
                name="delivery-address"
                value={a.id}
                checked={selected}
                onChange={() => onSelect(a.id)}
                className="sr-only"
              />
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                  {TYPE_LABEL[a.address_type]}
                </span>
                {a.is_default && (
                  <span className="bg-lime px-2 py-0.5 font-mono text-xs uppercase tracking-widest text-forest">
                    Default
                  </span>
                )}
                {selected && (
                  <span className="ml-auto font-mono text-xs uppercase tracking-widest text-forest">
                    ● Selected
                  </span>
                )}
              </span>
              <span className="mt-3 block [overflow-wrap:anywhere] text-base font-medium text-forest">
                {a.full_name}
              </span>
              <span className="mt-0.5 block font-mono text-sm text-ink-muted">{a.phone}</span>
              <span className="mt-3 block [overflow-wrap:anywhere] text-sm leading-relaxed text-charcoal">
                {a.address_line_1}
                {a.address_line_2 && `, ${a.address_line_2}`}
                <br />
                {a.city}, {a.state} {a.postal_code}
                <br />
                {a.country}
                {a.landmark && <span className="block text-ink-muted">Landmark: {a.landmark}</span>}
              </span>
            </label>
          )
        })}
      </div>
      {error && (
        <p id="address-error" role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <p className="mt-4 text-sm text-ink-muted">
        Need a different address?{' '}
        <Link to="/account/addresses" className="font-medium text-forest underline">
          Manage addresses
        </Link>
      </p>
    </fieldset>
  )
}
