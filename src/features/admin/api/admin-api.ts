import { apiClient as api } from '@/lib/api-client'
import type {
  AdminDomain,
  AdminDomainImage,
  DomainCreatePayload,
  DomainUpdatePayload,
  PublicMarketplaceCounts,
} from '../types'

// All /domains endpoints require the ADMIN role (enforced by the backend).
export async function fetchDomains() {
  return (await api.get<AdminDomain[]>('/domains')).data
}

export async function fetchDomain(id: number) {
  return (await api.get<AdminDomain>(`/domains/${id}`)).data
}

export async function createDomain(payload: DomainCreatePayload) {
  return (await api.post<AdminDomain>('/domains', payload)).data
}

export async function updateDomain({ id, payload }: { id: number; payload: DomainUpdatePayload }) {
  return (await api.patch<AdminDomain>(`/domains/${id}`, payload)).data
}

export async function fetchDomainImages(id: number) {
  return (await api.get<AdminDomainImage[]>(`/domains/${id}/images`)).data
}

export async function uploadDomainImages({ id, files }: { id: number; files: File[] }) {
  const body = new FormData()
  files.forEach((f) => body.append('files', f))
  return (await api.post<AdminDomainImage[]>(`/domains/${id}/images`, body)).data
}

export async function deleteDomainImage({ id, imageId }: { id: number; imageId: number }) {
  return (await api.delete(`/domains/${id}/images/${imageId}`)).data
}

export async function setPrimaryDomainImage({ id, imageId }: { id: number; imageId: number }) {
  return (await api.patch<AdminDomainImage>(`/domains/${id}/images/${imageId}/primary`)).data
}

// Public discovery endpoints: the only product/seller figures an admin can read. They count what
// buyers can see (active items), not everything stored.
export async function fetchPublicCounts(): Promise<PublicMarketplaceCounts> {
  const [products, sellers] = await Promise.all([
    api.get<{ total: number }>('/discovery/products', { params: { limit: 1 } }),
    api.get<unknown[]>('/discovery/sellers'),
  ])
  return { products: products.data.total, sellers: sellers.data.length }
}

// GET /health/db: 200 when the API can reach its database, 503 otherwise. Public, no body needed.
export async function fetchDatabaseHealth() {
  return (await api.get<{ status: string; message: string }>('/health/db')).data
}
