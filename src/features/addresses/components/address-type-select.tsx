import { useId } from 'react'
import { cn } from '@/lib/cn'
import type { AddressType } from '../types'

const OPTIONS: { value: AddressType; label: string }[] = [
  { value: 'HOME', label: 'Home' },
  { value: 'OFFICE', label: 'Office' },
  { value: 'OTHER', label: 'Other' },
]

interface Props {
  value: AddressType
  onChange: (value: AddressType) => void
  disabled?: boolean
}

/** Segmented radio group for the address type. */
export function AddressTypeSelect({ value, onChange, disabled }: Props) {
  const name = useId()
  return (
    <fieldset disabled={disabled}>
      <legend className="block text-sm font-medium text-forest">Address type</legend>
      <div className="mt-2 inline-flex gap-1 rounded-full bg-mist p-1 ring-1 ring-line">
        {OPTIONS.map((o) => (
          <label
            key={o.value}
            className={cn(
              'cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition-colors',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest',
              value === o.value ? 'bg-forest text-ivory shadow-card' : 'text-forest hover:bg-paper',
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
