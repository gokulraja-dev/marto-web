import { useId, type ComponentProps } from 'react'
import type { Domain } from '../types'

interface Props extends ComponentProps<'select'> {
  domains: Domain[]
  error?: string
}

/** Labelled native select of Marto domains (global; sellers can only choose one). */
export function DomainSelect({ domains, error, id, ...props }: Props) {
  const auto = useId()
  const selectId = id ?? auto
  return (
    <div>
      <label htmlFor={selectId} className="block text-sm font-medium text-forest">
        Domain
      </label>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={`mt-2 h-12 w-full border bg-white px-3 text-base transition-colors focus:border-forest ${error ? 'border-danger' : 'border-line hover:border-forest/50'}`}
        {...props}
      >
        <option value="">Choose a domain…</option>
        {domains.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${selectId}-error`} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
