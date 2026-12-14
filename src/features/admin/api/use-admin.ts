import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import {
  createDomain,
  deleteDomainImage,
  fetchDomain,
  fetchDomainImages,
  fetchDomains,
  fetchPublicCounts,
  setPrimaryDomainImage,
  updateDomain,
  uploadDomainImages,
} from './admin-api'

export const ADMIN_DOMAINS_KEY = ['admin', 'domains'] as const
const domainKey = (id: number) => ['admin', 'domain', id] as const
const imagesKey = (id: number) => ['admin', 'domain', id, 'images'] as const

function useIsAdmin() {
  return useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'ADMIN')
}

export function useAdminDomains() {
  return useQuery({ queryKey: ADMIN_DOMAINS_KEY, queryFn: fetchDomains, enabled: useIsAdmin() })
}

export function useAdminDomain(id: number) {
  const enabled = useIsAdmin() && Number.isInteger(id) && id > 0
  return useQuery({ queryKey: domainKey(id), queryFn: () => fetchDomain(id), enabled })
}

export function useDomainImages(id: number) {
  return useQuery({
    queryKey: imagesKey(id),
    queryFn: () => fetchDomainImages(id),
    enabled: useIsAdmin(),
  })
}

export function usePublicCounts() {
  return useQuery({
    queryKey: ['admin', 'public-counts'],
    queryFn: fetchPublicCounts,
    enabled: useIsAdmin(),
  })
}

function useRefreshDomains() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['admin'] })
}

export function useCreateDomain() {
  const refresh = useRefreshDomains()
  return useMutation({ mutationFn: createDomain, onSettled: refresh })
}

export function useUpdateDomain() {
  const refresh = useRefreshDomains()
  return useMutation({ mutationFn: updateDomain, onSettled: refresh })
}

export function useUploadDomainImages() {
  const refresh = useRefreshDomains()
  return useMutation({ mutationFn: uploadDomainImages, onSettled: refresh })
}

export function useDeleteDomainImage() {
  const refresh = useRefreshDomains()
  return useMutation({ mutationFn: deleteDomainImage, onSettled: refresh })
}

export function useSetPrimaryDomainImage() {
  const refresh = useRefreshDomains()
  return useMutation({ mutationFn: setPrimaryDomainImage, onSettled: refresh })
}
