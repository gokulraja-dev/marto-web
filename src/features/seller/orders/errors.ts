import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import type { SellerOrderAction } from './types'

const VERB: Record<SellerOrderAction, string> = {
  accept: 'accept this order',
  reject: 'reject this order',
  dispatch: 'dispatch this order',
  delivered: 'mark this order as delivered',
}

/**
 * Accepting can also fail with a 400 about stock or an unavailable product. That is not a state
 * problem: the backend rolled everything back and the order is still Requested.
 */
const STOCK_PROBLEM = /insufficient stock|product unavailable/i

export function describeSellerActionError(error: unknown, action: SellerOrderAction) {
  const detail = getErrorMessage(error, '')
  switch (getErrorStatus(error)) {
    case 400:
      if (action === 'accept' && STOCK_PROBLEM.test(detail)) {
        return `${detail} Nothing was reserved and the order is still Requested.`
      }
      return `This order is no longer in a state where you can ${VERB[action]}. It was refreshed and shows its current status.`
    case 409:
      return 'This order was updated elsewhere (for example, the buyer cancelled it). It was refreshed and shows its current status. Check it before trying again.'
    case 503:
      return `The order service is busy right now, so we couldn’t ${VERB[action]}. Nothing was changed. You can try again in a moment.`
    case 404:
      return 'This order could not be found in your account.'
    case undefined:
      return `We couldn’t confirm whether this order was updated (no response from the server). It was refreshed below: check its status before trying again.`
    default:
      return getErrorMessage(error, `We couldn’t ${VERB[action]}. Please try again.`)
  }
}
