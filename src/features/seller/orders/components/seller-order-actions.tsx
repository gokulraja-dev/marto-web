import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { OrderStatus } from '@/types/order'
import { useSellerOrderAction } from '../api/use-seller-orders'
import { describeSellerActionError } from '../errors'
import type { SellerOrderAction } from '../types'

export interface ActionNotice {
  kind: 'success' | 'error'
  message: string
}

interface Props {
  orderId: number
  status: OrderStatus
  onNotice: (notice: ActionNotice) => void
}

/** Which actions the seller may take per status. The backend still decides. */
const ACTIONS: Partial<Record<OrderStatus, SellerOrderAction[]>> = {
  REQUESTED: ['accept', 'reject'],
  ACCEPTED: ['dispatch'],
  DISPATCHED: ['delivered'],
}

const COPY: Record<
  SellerOrderAction,
  { button: string; title: string; body: string; yes: string; no: string; done: string }
> = {
  accept: {
    button: 'Accept order',
    title: 'Accept this order?',
    body: 'Stock for tracked products is reserved for this order. If any item can’t be reserved, the order stays Requested and nothing changes.',
    yes: 'Yes, accept order',
    no: 'Not yet',
    done: 'Order accepted.',
  },
  reject: {
    button: 'Reject order',
    title: 'Reject this order?',
    body: 'The buyer will see this order as Rejected. This can’t be undone.',
    yes: 'Yes, reject order',
    no: 'Keep order',
    done: 'Order rejected.',
  },
  dispatch: {
    button: 'Mark as dispatched',
    title: 'Mark this order as dispatched?',
    body: 'Use this once the goods have left you. It can’t be undone.',
    yes: 'Yes, mark dispatched',
    no: 'Not yet',
    done: 'Order marked as dispatched.',
  },
  delivered: {
    button: 'Mark as delivered',
    title: 'Mark this order as delivered?',
    body: 'Use this once the buyer has the goods. The buyer can then confirm receipt. It can’t be undone.',
    yes: 'Yes, mark delivered',
    no: 'Not yet',
    done: 'Order marked as delivered.',
  },
}

function focusLater(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus())
}

/** Seller actions with an inline confirmation each. Nothing is changed optimistically. */
export function SellerOrderActions({ orderId, status, onNotice }: Props) {
  const [confirming, setConfirming] = useState<SellerOrderAction | null>(null)
  // Synchronous guard: two quick clicks can both fire before `isPending` re-renders.
  const inFlight = useRef(false)

  const finish = (notice: ActionNotice) => {
    inFlight.current = false
    setConfirming(null)
    onNotice(notice)
  }
  const accept = useSellerOrderAction('accept', {
    onSuccess: (message) => finish({ kind: 'success', message: message || COPY.accept.done }),
    onError: (e) => finish({ kind: 'error', message: describeSellerActionError(e, 'accept') }),
  })
  const reject = useSellerOrderAction('reject', {
    onSuccess: (message) => finish({ kind: 'success', message: message || COPY.reject.done }),
    onError: (e) => finish({ kind: 'error', message: describeSellerActionError(e, 'reject') }),
  })
  const dispatch = useSellerOrderAction('dispatch', {
    onSuccess: (message) => finish({ kind: 'success', message: message || COPY.dispatch.done }),
    onError: (e) => finish({ kind: 'error', message: describeSellerActionError(e, 'dispatch') }),
  })
  const delivered = useSellerOrderAction('delivered', {
    onSuccess: (message) => finish({ kind: 'success', message: message || COPY.delivered.done }),
    onError: (e) => finish({ kind: 'error', message: describeSellerActionError(e, 'delivered') }),
  })
  const mutations = { accept, reject, dispatch, delivered }
  const pending = accept.isPending || reject.isPending || dispatch.isPending || delivered.isPending

  const actions = ACTIONS[status]
  if (!actions) return null

  function run(action: SellerOrderAction) {
    if (inFlight.current) return
    inFlight.current = true
    mutations[action].mutate(orderId)
  }

  if (confirming && actions.includes(confirming)) {
    const c = COPY[confirming]
    return (
      <div
        role="group"
        aria-labelledby="order-action-title"
        className="mt-8 rounded-2xl border border-forest/40 bg-white p-5 shadow-card"
        onKeyDown={(e) => {
          if (e.key === 'Escape' && !pending) {
            setConfirming(null)
            focusLater(`order-action-${confirming}`)
          }
        }}
      >
        <p id="order-action-title" className="font-medium text-forest">
          {c.title}
        </p>
        <p className="mt-1 text-sm text-ink-muted">{c.body}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="primary" size="sm" disabled={pending} onClick={() => run(confirming)}>
            {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
            {c.yes}
          </Button>
          <Button
            variant="outline"
            size="sm"
            autoFocus
            disabled={pending}
            onClick={() => {
              setConfirming(null)
              focusLater(`order-action-${confirming}`)
            }}
          >
            {c.no}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {actions.map((a, i) => (
        <Button
          key={a}
          id={`order-action-${a}`}
          variant={i === 0 ? 'accent' : 'outline'}
          disabled={pending}
          onClick={() => setConfirming(a)}
        >
          {COPY[a].button}
        </Button>
      ))}
    </div>
  )
}
