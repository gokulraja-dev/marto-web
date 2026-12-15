import type { ReactNode } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from './button'
import { Dialog } from './dialog'

interface Props {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  /** `danger` for destructive or irreversible actions. */
  tone?: 'danger' | 'primary'
  /** While true the dialog cannot be dismissed and the confirm button shows a spinner. */
  pending?: boolean
  /** Failure message from the last attempt (shown inside the dialog). */
  error?: string | null
}

/** Asks before an action. Focus starts on Cancel, so Enter never confirms by accident. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'danger',
  pending,
  error,
}: Props) {
  const danger = tone === 'danger'
  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissible={!pending}
      size="sm"
      title={
        <span className="flex items-center gap-3">
          <span
            aria-hidden
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-xl',
              danger ? 'bg-danger-soft text-danger' : 'bg-sage text-forest',
            )}
          >
            <AlertTriangle className="size-5" />
          </span>
          {title}
        </span>
      }
      description={description}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={pending} data-autofocus>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={pending}>
            {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
            {confirmLabel}
          </Button>
        </>
      }
    >
      {error && (
        <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
    </Dialog>
  )
}
