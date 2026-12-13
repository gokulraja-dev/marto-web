import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  fetchDomains,
  updateCategory,
} from './category-api'

export const SELLER_CATEGORIES_KEY = ['seller', 'categories'] as const
export const SELLER_DOMAINS_KEY = ['seller', 'domains'] as const

function useIsSeller() {
  return useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'SELLER')
}

/** Domains are global reference data that rarely changes, so keep them for a while. */
export function useSellerDomains() {
  return useQuery({
    queryKey: SELLER_DOMAINS_KEY,
    queryFn: fetchDomains,
    enabled: useIsSeller(),
    staleTime: 10 * 60_000,
  })
}

export function useSellerCategories() {
  return useQuery({
    queryKey: SELLER_CATEGORIES_KEY,
    queryFn: fetchCategories,
    enabled: useIsSeller(),
  })
}

interface Callbacks<T> {
  onSuccess?: (data: T) => void
  onError?: (error: unknown) => void
}

// Callbacks are hook-level so they still fire when the card/form that started the mutation
// unmounts (e.g. after a delete). Every mutation refetches, also on error, so a stale list
// (e.g. a 404 after deletion elsewhere, or a 409 after a product was added) re-syncs.
function useCategoryMutation<TVariables, TData>(
  mutationFn: (v: TVariables) => Promise<TData>,
  callbacks?: Callbacks<TData>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: callbacks?.onSuccess,
    onError: callbacks?.onError,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SELLER_CATEGORIES_KEY }),
  })
}

type Data<F extends (...args: never[]) => Promise<unknown>> = Awaited<ReturnType<F>>

export const useCreateCategory = (c?: Callbacks<Data<typeof createCategory>>) =>
  useCategoryMutation(createCategory, c)
export const useUpdateCategory = (c?: Callbacks<Data<typeof updateCategory>>) =>
  useCategoryMutation(updateCategory, c)
export const useDeleteCategory = (c?: Callbacks<Data<typeof deleteCategory>>) =>
  useCategoryMutation(deleteCategory, c)
