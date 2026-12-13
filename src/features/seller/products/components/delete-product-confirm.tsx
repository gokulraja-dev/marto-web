import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  pending: boolean
  /** Product name, so the group has a unique accessible name when several cards are shown. */
  name: string
  onConfirm: () => void
  onCancel: () => void
}

/** Inline confirmation (no modal component exists). */
export function DeleteProductConfirm({ name, pending, onConfirm, onCancel }: Props) {
  return (
    <div
      role="group"
      aria-label={`Confirm deleting ${name}`}
      onKeyDown={(e) => e.key === 'Escape' && !pending && onCancel()}
      className="mt-4 border-t border-line pt-4"
    >
      <p className="text-sm font-medium text-forest">Delete this product permanently?</p>
      <p className="mt-1 text-sm text-ink-muted">
        It will no longer be available in your product list or to buyers, and this can’t be undone.
        Past orders keep the product’s name and stay readable.
      </p>
      <div className="mt-3 flex gap-2">
        <Button variant="outline" size="sm" disabled={pending} onClick={onConfirm}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Yes, delete
        </Button>
        <Button variant="ghost" size="sm" autoFocus disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
