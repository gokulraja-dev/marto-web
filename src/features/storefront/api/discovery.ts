import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { Category, Domain, Seller, SellerStorefront } from '../types'

// Public discovery endpoints: GET /discovery/domains, /discovery/categories, /discovery/sellers.
const staleTime = 5 * 60_000

export function useDomains() {
  return useQuery({
    queryKey: ['discovery', 'domains'],
    queryFn: async () => (await apiClient.get<Domain[]>('/discovery/domains')).data,
    staleTime,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['discovery', 'categories'],
    queryFn: async () => (await apiClient.get<Category[]>('/discovery/categories')).data,
    staleTime,
  })
}

export function useSellers() {
  return useQuery({
    queryKey: ['discovery', 'sellers'],
    queryFn: async () => (await apiClient.get<Seller[]>('/discovery/sellers')).data,
    staleTime,
  })
}

// GET /storefront/{seller_slug} — 404 when the seller doesn't exist or is inactive.
export function useSellerStorefront(slug: string | undefined) {
  return useQuery({
    queryKey: ['storefront', slug],
    queryFn: async () =>
      (await apiClient.get<SellerStorefront>(`/storefront/${encodeURIComponent(slug!)}`)).data,
    enabled: !!slug,
  })
}
