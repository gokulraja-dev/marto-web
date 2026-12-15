import { useRef, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { describeActionError, type OrderAction } from '../errors'
import { useCancelOrder, useConfirmReceipt } from '../api/use-orders'
import type { OrderStatus } from '../types'

export interface ActionNotice {
  kind: 'success' | 'error'
  message: string
}

interface Props {
  orderId: number
  orderNumber?: string
  status: OrderStatus
  onNotice: (notice: ActionNotice) => void
  /** `inline` (order cards): small buttons. `page`: regular size. */
  layout?: 'page' | 'inline'
}

const CANCELLABLE: OrderStatus[] = ['REQUESTED', 'ACCEPTED']

/**
 * Buyer actions. Which one shows depends only on the status the backend reported; the backend
 * still decides (400/404/409/503 are surfaced). Nothing is changed optimistically. Each action
 * is confirmed in a dialog whose focus starts on the safe choice.
 */
export function OrderActions({ orderId, orderNumber, status, onNotice, layout = 'page' }: Props) {
  const inline = layout === 'inline'
  const [confirming, setConfirming] = useState<OrderAction | null>(null)
  // Synchronous guard: two quick clicks can both fire before `isPending` re-renders.
  const inFlight = useRef(false)

  const finish = (notice: ActionNotice) => {
    inFlight.current = false
    setConfirming(null)
    onNotice(notice)
  }
  const cancel = useCancelOrder({
    onSuccess: () => finish({ kind: 'success', message: 'Your order was cancelled.' }),
    onError: (e) => finish({ kind: 'error', message: describeActionError(e, 'cancel') }),
  })
  const confirmReceipt = useConfirmReceipt({
    onSuccess: () =>
      finish({ kind: 'success', message: 'Thanks. Receipt confirmed and the order is completed.' }),
    onError: (e) => finish({ kind: 'error', message: describeActionError(e, 'confirm') }),
  })

  const canCancel = CANCELLABLE.includes(status)
  const canConfirm = status === 'DELIVERED'
  if (!canCancel && !canConfirm) return null

  function run(action: OrderAction) {
    if (inFlight.current) return
    inFlight.current = true
    ;(action === 'cancel' ? cancel : confirmReceipt).mutate(orderId)
  }

  const size = inline ? 'sm' : 'md'
  const label = orderNumber ? ` ${orderNumber}` : ''

  return (
    <>
      {canConfirm && (
        <Button variant="accent" size={size} onClick={() => setConfirming('confirm')}>
          <CheckCircle2 aria-hidden className="size-4" /> Confirm receipt
        </Button>
      )}
      {canCancel && (
        <Button variant="outline" size={size} onClick={() => setConfirming('cancel')}>
          <XCircle aria-hidden className="size-4" /> Cancel order
        </Button>
      )}

      <ConfirmDialog
        open={confirming === 'cancel'}
        onClose={() => setConfirming(null)}
        onConfirm={() => run('cancel')}
        title="Cancel this order?"
        description={
          status === 'ACCEPTED'
            ? `The seller has already accepted order${label}. Cancelling it can’t be undone.`
            : `The seller hasn’t responded to order${label} yet. Cancelling it can’t be undone.`
        }
        confirmLabel="Yes, cancel order"
        cancelLabel="Keep order"
        tone="danger"
        pending={cancel.isPending}
      />
      <ConfirmDialog
        open={confirming === 'confirm'}
        onClose={() => setConfirming(null)}
        onConfirm={() => run('confirm')}
        title="Confirm you received this order?"
        description={`This marks order${label} as completed and can’t be undone.`}
        confirmLabel="Yes, I received it"
        cancelLabel="Not yet"
        tone="primary"
        pending={confirmReceipt.isPending}
      />
    </>
  )
}
