import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { describeActionError, type OrderAction } from '../errors'
import { useCancelOrder, useConfirmReceipt } from '../api/use-orders'
import type { OrderStatus } from '../types'

export interface ActionNotice {
  kind: 'success' | 'error'
  message: string
}

interface Props {
  orderId: number
  status: OrderStatus
  onNotice: (notice: ActionNotice) => void
  /** `inline` (order cards): buttons only, no top margin, confirmation spans the full row. */
  layout?: 'page' | 'inline'
}

const CANCELLABLE: OrderStatus[] = ['REQUESTED', 'ACCEPTED']

/**
 * Buyer actions. Which one shows depends only on the status the backend reported; the backend
 * still decides (400/404/409/503 are surfaced). Nothing is changed optimistically.
 */
export function OrderActions({ orderId, status, onNotice, layout = 'page' }: Props) {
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

  const pending = cancel.isPending || confirmReceipt.isPending
  const canCancel = CANCELLABLE.includes(status)
  const canConfirm = status === 'DELIVERED'
  if (!canCancel && !canConfirm) return null

  function run(action: OrderAction) {
    if (inFlight.current) return
    inFlight.current = true
    ;(action === 'cancel' ? cancel : confirmReceipt).mutate(orderId)
  }

  if (confirming) {
    const isCancel = confirming === 'cancel'
    return (
      <div
        role="group"
        aria-labelledby="order-action-title"
        className={`${inline ? 'w-full' : 'mt-8'} rounded-2xl border border-forest/40 bg-white p-4 shadow-card sm:p-5`}
      >
        <p id="order-action-title" className="font-medium text-forest">
          {isCancel ? 'Cancel this order?' : 'Confirm you received this order?'}
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          {isCancel
            ? status === 'ACCEPTED'
              ? 'The seller has already accepted this order. Cancelling it can’t be undone.'
              : 'The seller hasn’t responded yet. Cancelling it can’t be undone.'
            : 'This marks the order as completed and can’t be undone.'}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="primary" size="sm" disabled={pending} onClick={() => run(confirming)}>
            {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
            {isCancel ? 'Yes, cancel order' : 'Yes, I received it'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            autoFocus
            disabled={pending}
            onClick={() => setConfirming(null)}
          >
            {isCancel ? 'Keep order' : 'Not yet'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={`${inline ? '' : 'mt-8 '}flex flex-wrap gap-2 sm:gap-3`}>
      {canConfirm && (
        <Button
          variant="accent"
          size={inline ? 'sm' : 'md'}
          onClick={() => setConfirming('confirm')}
        >
          Confirm receipt
        </Button>
      )}
      {canCancel && (
        <Button
          variant="outline"
          size={inline ? 'sm' : 'md'}
          onClick={() => setConfirming('cancel')}
        >
          Cancel order
        </Button>
      )}
    </div>
  )
}
