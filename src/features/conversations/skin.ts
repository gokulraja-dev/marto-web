import { createContext, useContext } from 'react'

/**
 * Visual skin for the shared messaging UI. Buyers get the Phase 3 design; sellers keep their
 * current look until the seller portal is redesigned. Behaviour is identical for both.
 */
export const BuyerSkinContext = createContext(false)

export function useBuyerSkin() {
  return useContext(BuyerSkinContext)
}
