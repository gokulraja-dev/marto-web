import { useLocation } from 'react-router-dom'

/** Pages reached from a card link carry `state.from` (path + query) so "Back" restores filters. */
export interface FromState {
  from?: string
}

export function useBackLink() {
  const { state } = useLocation()
  const from = (state as FromState | null)?.from

  if (!from) return { to: '/', label: 'Back to Discover' }
  const path = from.split('?')[0]
  if (path.startsWith('/sellers/')) return { to: from, label: 'Back to storefront' }
  if (path.startsWith('/products/')) return { to: from, label: 'Back to product' }
  return { to: from, label: from.includes('?') ? 'Back to results' : 'Back to Discover' }
}
