import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteAddressConfirm({ pending, onConfirm, onCancel }: Props) {
  return (
    <div
      role="group"
      aria-label="Confirm deleting this address"
      className="mt-4 border-t border-line pt-4"
    >
      <p className="text-sm font-medium text-forest">Delete this address?</p>
      <p className="mt-1 text-sm text-ink-muted">
        Past orders keep their delivery address details.
      </p>
      <div className="mt-3 flex gap-2">
        <Button variant="outline" size="sm" disabled={pending} onClick={onConfirm}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Yes, delete
        </Button>
        <Button variant="ghost" size="sm" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
