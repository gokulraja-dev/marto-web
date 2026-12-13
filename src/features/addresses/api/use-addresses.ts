import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
  setDefaultAddress,
  updateAddress,
} from './address-api'

export const ADDRESSES_KEY = ['addresses'] as const

/** The buyer's saved addresses. Only fetched for a signed-in BUYER. */
export function useAddresses() {
  const isBuyer = useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'BUYER')
  return useQuery({ queryKey: ADDRESSES_KEY, queryFn: fetchAddresses, enabled: isBuyer })
}

interface Callbacks {
  onSuccess?: () => void
  onError?: (error: unknown) => void
}

// Callbacks are hook-level on purpose: they still fire when the card/form that triggered the
// mutation unmounts (e.g. after a delete). Every mutation refetches, also on error, so a stale
// list (e.g. 404 after deletion elsewhere) re-syncs.
function useAddressMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  callbacks?: Callbacks,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: callbacks?.onSuccess,
    onError: callbacks?.onError,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY }),
  })
}

export const useCreateAddress = (c?: Callbacks) => useAddressMutation(createAddress, c)
export const useUpdateAddress = (c?: Callbacks) => useAddressMutation(updateAddress, c)
export const useDeleteAddress = (c?: Callbacks) => useAddressMutation(deleteAddress, c)
export const useSetDefaultAddress = (c?: Callbacks) => useAddressMutation(setDefaultAddress, c)
