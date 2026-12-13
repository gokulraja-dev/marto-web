import { apiClient as api } from '@/lib/api-client'
import type {
  SellerImage,
  SellerProfile,
  SellerProfilePayload,
  SellerProfileUpdate,
} from '../types'

/** 404 means the seller has not created a profile yet. */
export async function fetchSellerProfile() {
  return (await api.get<SellerProfile>('/sellers/me')).data
}

export async function createSellerProfile(payload: SellerProfilePayload) {
  return (await api.post<SellerProfile>('/sellers/profile', payload)).data
}

export async function updateSellerProfile(payload: SellerProfileUpdate) {
  return (await api.patch<SellerProfile>('/sellers/me', payload)).data
}

// Multipart: no Content-Type header is set so the browser adds the boundary itself.
/** Field name `file`. Replaces any existing logo; returns the whole profile. */
export async function uploadSellerLogo(file: File) {
  const body = new FormData()
  body.append('file', file)
  return (await api.post<SellerProfile>('/sellers/me/logo', body)).data
}

/** 404 "Seller logo not found" when there is none; returns the whole profile. */
export async function deleteSellerLogo() {
  return (await api.delete<SellerProfile>('/sellers/me/logo')).data
}

export async function fetchSellerImages() {
  return (await api.get<SellerImage[]>('/sellers/me/images')).data
}

/** Field name `files` (repeated). All-or-nothing; returns only the newly created images. */
export async function uploadSellerImages(files: File[]) {
  const body = new FormData()
  for (const f of files) body.append('files', f)
  return (await api.post<SellerImage[]>('/sellers/me/images', body)).data
}

export async function deleteSellerImage(id: number) {
  return (await api.delete<{ message: string }>(`/sellers/me/images/${id}`)).data
}
