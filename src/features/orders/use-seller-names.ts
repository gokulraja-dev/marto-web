import { useMemo } from 'react'
import { useSellers } from '@/features/storefront'

export const SELLER_FALLBACK = 'Seller'

/**
 * Resolves seller names for orders. The order response has only `seller_id`, and public
 * discovery lists only active sellers with at least one active product, so a seller can be
 * missing: callers show a neutral fallback, never a guessed name.
 */
export function useSellerNames() {
  const { data, isPending } = useSellers()
  const sellers = useMemo(() => new Map((data ?? []).map((s) => [s.id, s])), [data])
  return {
    /** True until discovery answers; after that a missing seller gets the fallback. */
    loading: isPending,
    nameFor: (sellerId: number) => sellers.get(sellerId)?.business_name ?? SELLER_FALLBACK,
    /** The public seller (name, slug, city) or undefined when discovery doesn't list them. */
    sellerFor: (sellerId: number) => sellers.get(sellerId),
  }
}
