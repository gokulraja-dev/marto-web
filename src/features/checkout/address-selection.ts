import type { Address } from '@/features/addresses'

/**
 * Which address is selected: the buyer's pick if it still exists, otherwise the default,
 * otherwise the only address. With several addresses and no default there is no selection:
 * the buyer must choose.
 */
export function pickAddressId(addresses: Address[], chosenId: number | null) {
  const chosen = addresses.find((a) => a.id === chosenId)
  if (chosen) return chosen.id
  const fallback =
    addresses.find((a) => a.is_default) ?? (addresses.length === 1 ? addresses[0] : undefined)
  return fallback?.id ?? null
}
