import { getErrorMessage, getErrorStatus } from '@/lib/errors'

export type OrderAction = 'cancel' | 'confirm'

const VERB: Record<OrderAction, string> = {
  cancel: 'cancel this order',
  confirm: 'confirm receipt',
}

/**
 * Buyer-facing message for a failed cancel / confirm-receipt. 400 and 409 carry a specific
 * backend `detail` (wrong status, lost race, stock could not be released) and are shown as-is.
 */
export function describeActionError(error: unknown, action: OrderAction) {
  switch (getErrorStatus(error)) {
    case 404:
      return 'This order could not be found. It may not belong to your account.'
    case 503:
      return `The order service is busy right now, so we couldn’t ${VERB[action]}. Nothing was changed. You can try again in a moment.`
    case 400:
    case 409:
      return `${getErrorMessage(error)} The order below shows its current status.`
    default:
      return getErrorMessage(error, `We couldn’t ${VERB[action]}. Please try again.`)
  }
}
