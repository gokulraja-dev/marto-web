import { apiClient as api } from '@/lib/api-client'
import type { Address, AddressPayload } from '../types'

export async function fetchAddresses() {
  return (await api.get<Address[]>('/addresses')).data
}
export async function createAddress(payload: AddressPayload) {
  return (await api.post<Address>('/addresses', payload)).data
}
export async function updateAddress({ id, payload }: { id: number; payload: AddressPayload }) {
  return (await api.patch<Address>(`/addresses/${id}`, payload)).data
}
export async function deleteAddress(id: number) {
  return (await api.delete<{ message: string }>(`/addresses/${id}`)).data
}
export async function setDefaultAddress(id: number) {
  return (await api.patch<Address>(`/addresses/${id}/default`)).data
}
