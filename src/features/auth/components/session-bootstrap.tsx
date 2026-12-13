import { useEffect, type ReactNode } from 'react'
import { restoreSession } from '../api/session'

/** Restores the session once at startup. Guards and the header read the resulting status. */
export function SessionBootstrap({ children }: { children: ReactNode }) {
  useEffect(() => {
    void restoreSession()
  }, [])
  return children
}
