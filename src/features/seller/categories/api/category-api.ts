import { apiClient as api } from '@/lib/api-client'
import type { Category, CategoryCreatePayload, CategoryUpdatePayload, Domain } from '../types'

/** Active domains only (public endpoint). */
export async function fetchDomains() {
  return (await api.get<Domain[]>('/discovery/domains')).data
}

/** The seller's own categories, newest first, unpaginated. 404 = no seller profile yet. */
export async function fetchCategories() {
  return (await api.get<Category[]>('/categories/me')).data
}

export async function createCategory(payload: CategoryCreatePayload) {
  return (await api.post<Category>('/categories', payload)).data
}

export async function updateCategory({
  id,
  payload,
}: {
  id: number
  payload: CategoryUpdatePayload
}) {
  return (await api.patch<Category>(`/categories/${id}`, payload)).data
}

/** 409 when products still reference the category. */
export async function deleteCategory(id: number) {
  return (await api.delete<{ message: string }>(`/categories/${id}`)).data
}
