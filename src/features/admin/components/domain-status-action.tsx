import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/errors'
import { useUpdateDomain } from '../api/use-admin'
import type { AdminDomain } from '../types'

interface Props {
  domain: AdminDomain
  notify?: (message: string, kind: 'success' | 'error') => void
  size?: 'sm' | 'md'
  /** Describe the consequence under the confirm prompt (used on the detail page). */
  explain?: boolean
}

/** Activate / deactivate. Deactivating asks for confirmation because it hides the domain from buyers and sellers. */
export function DomainStatusAction({ domain, notify, size = 'sm', explain }: Props) {
  const [confirming, setConfirming] = useState(false)
  const update = useUpdateDomain()
  const busy = useRef(false)

  function apply(next: boolean) {
    if (busy.current) return
    busy.current = true
    update.mutate(
      { id: domain.id, payload: { is_active: next } },
      {
        onSuccess: () =>
          notify?.(`${domain.name} ${next ? 'activated' : 'deactivated'}.`, 'success'),
        onError: (e) => notify?.(getErrorMessage(e), 'error'),
        onSettled: () => {
          busy.current = false
          setConfirming(false)
        },
      },
    )
  }

  const spinner = update.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />

  if (!domain.is_active) {
    return (
      <Button variant="accent" size={size} disabled={update.isPending} onClick={() => apply(true)}>
        {spinner}
        Activate
      </Button>
    )
  }
  if (confirming) {
    return (
      <div role="group" aria-label={`Confirm deactivating ${domain.name}`}>
        {explain && (
          <p className="mb-2 text-sm text-ink-muted">
            Deactivating hides this domain from the storefront and from sellers choosing a domain.
          </p>
        )}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size={size}
            disabled={update.isPending}
            onClick={() => apply(false)}
          >
            {spinner}
            Deactivate
          </Button>
          <Button
            variant="ghost"
            size={size}
            disabled={update.isPending}
            onClick={() => setConfirming(false)}
          >
            Cancel
          </Button>
        </div>
      </div>
    )
  }
  return (
    <Button
      variant="outline"
      size={size}
      aria-label={`Deactivate ${domain.name}`}
      onClick={() => setConfirming(true)}
    >
      Deactivate
    </Button>
  )
}
