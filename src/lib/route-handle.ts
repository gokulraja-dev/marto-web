import { useMatches } from 'react-router-dom'
import type { Crumb } from '@/components/ui/breadcrumbs'

/** Route `handle` used by the seller and admin shells for the page title and breadcrumbs. */
export interface RouteHandle {
  title: string
  /** Ancestors shown before the title in the breadcrumb trail. */
  crumbs?: Crumb[]
}

export const handle = (h: RouteHandle) => h

/** The deepest matched route's handle. */
export function useRouteHandle(): RouteHandle | undefined {
  const matches = useMatches()
  return [...matches].reverse().find((m) => m.handle)?.handle as RouteHandle | undefined
}
