import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { ProductDetail, ProductFilters, ProductList } from '../types'

// GET /discovery/products — public, newest first.
async function fetchProducts(filters: ProductFilters) {
  const { data } = await apiClient.get<ProductList>('/discovery/products', {
    params: {
      search: filters.search,
      domain_id: filters.domainId,
      category_id: filters.categoryId,
      seller_id: filters.sellerId,
      page: filters.page,
      limit: filters.limit,
    },
  })
  return data
}

export function useDiscoveryProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['discovery', 'products', filters],
    queryFn: () => fetchProducts(filters),
    placeholderData: keepPreviousData,
  })
}

// GET /discovery/products/{product_id} — 404 when missing or inactive.
export function useDiscoveryProduct(productId: number | undefined) {
  return useQuery({
    queryKey: ['discovery', 'product', productId],
    queryFn: async () =>
      (await apiClient.get<ProductDetail>(`/discovery/products/${productId}`)).data,
    enabled: productId !== undefined,
  })
}
