import { Link } from 'react-router-dom'
import type { UseQueryResult } from '@tanstack/react-query'
import { buttonStyles } from '@/components/ui/button-styles'
import { Check, Home, Building2, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import type { Address } from '@/features/addresses'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'

const TYPE = {
  HOME: { label: 'Home', icon: Home },
  OFFICE: { label: 'Office', icon: Building2 },
  OTHER: { label: 'Other', icon: MapPin },
} as const

interface Props {
  query: UseQueryResult<Address[]>
  selectedId: number | null
  onSelect: (id: number) => void
  disabled: boolean
  /** Shown under the list, e.g. "choose an address". */
  error?: string
}

export function CheckoutAddressSection({ query, selectedId, onSelect, disabled, error }: Props) {
  const { data: addresses, isPending, isError, refetch, isFetching } = query

  if (isPending)
    return (
      <div aria-hidden className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-44 rounded-3xl" />
        <Skeleton className="h-44 rounded-3xl" />
      </div>
    )
  if (isError) {
    return (
      <ErrorState
        size="compact"
        title="Couldn’t load your addresses"
        onRetry={() => refetch()}
        retrying={isFetching}
      >
        {getErrorMessage(query.error)}
      </ErrorState>
    )
  }
  if (addresses.length === 0) {
    return (
      <EmptyState
        size="compact"
        illustration="map"
        title="You have no saved addresses"
        action={
          <Link to="/account/addresses" className={buttonStyles({ variant: 'primary' })}>
            Add an address
          </Link>
        }
      >
        Add a delivery address to place your order request.
      </EmptyState>
    )
  }

  return (
    <fieldset disabled={disabled} aria-describedby={error ? 'address-error' : undefined}>
      <legend className="sr-only">Delivery address</legend>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {addresses.map((a) => {
          const selected = a.id === selectedId
          const { label, icon: Icon } = TYPE[a.address_type]
          return (
            <label
              key={a.id}
              className={cn(
                'relative block min-w-0 cursor-pointer rounded-3xl bg-paper p-5 transition duration-200',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest',
                selected
                  ? 'shadow-lift ring-2 ring-forest'
                  : 'shadow-card ring-1 ring-line hover:ring-forest/40',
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
              <span className="flex items-center gap-2 pr-8">
                <span className="grid size-8 place-items-center rounded-xl bg-mist text-forest">
                  <Icon aria-hidden className="size-4" />
                </span>
                <span className="text-sm font-medium text-forest">{label}</span>
                {a.is_default && (
                  <Badge tone="lime" size="sm">
                    Default
                  </Badge>
                )}
              </span>
              <span
                aria-hidden
                className={cn(
                  'absolute top-5 right-5 grid size-6 place-items-center rounded-full transition',
                  selected ? 'bg-forest text-lime' : 'ring-2 ring-line-strong',
                )}
              >
                {selected && <Check className="size-3.5" />}
              </span>
              <span className="mt-4 block font-semibold text-forest [overflow-wrap:anywhere]">
                {a.full_name}
              </span>
              <span className="mt-0.5 block text-sm text-ink-muted tabular-nums">{a.phone}</span>
              <span className="mt-3 block text-sm leading-relaxed text-charcoal [overflow-wrap:anywhere]">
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
