import { apiClient as api } from '@/lib/api-client'
import type { Product, ProductCreatePayload, ProductImage, ProductUpdatePayload } from '../types'

/** The seller's own products, newest first, unpaginated. There is no `GET /products/{id}`. */
export async function fetchProducts() {
  return (await api.get<Product[]>('/products/me')).data
}

export async function createProduct(payload: ProductCreatePayload) {
  return (await api.post<Product>('/products', payload)).data
}

export async function updateProduct({
  id,
  payload,
}: {
  id: number
  payload: ProductUpdatePayload
}) {
  return (await api.patch<Product>(`/products/${id}`, payload)).data
}

/** Hard delete. Order items keep their product name snapshot (their `product_id` becomes null). */
export async function deleteProduct(id: number) {
  return (await api.delete<{ message: string }>(`/products/${id}`)).data
}

export async function fetchProductImages(productId: number) {
  return (await api.get<ProductImage[]>(`/products/${productId}/images`)).data
}

// Multipart: no Content-Type header is set so the browser adds the boundary itself.
/** Field name `files` (repeated). All-or-nothing; returns only the new images. Max 5 per product. */
export async function uploadProductImages({
  productId,
  files,
}: {
  productId: number
  files: File[]
}) {
  const body = new FormData()
  for (const f of files) body.append('files', f)
  return (await api.post<ProductImage[]>(`/products/${productId}/images`, body)).data
}

export async function deleteProductImage({
  productId,
  imageId,
}: {
  productId: number
  imageId: number
}) {
  return (await api.delete<{ message: string }>(`/products/${productId}/images/${imageId}`)).data
}

/** Makes this image primary; the others become non-primary on the server. */
export async function setPrimaryProductImage({
  productId,
  imageId,
}: {
  productId: number
  imageId: number
}) {
  return (await api.patch<ProductImage>(`/products/${productId}/images/${imageId}/primary`)).data
}
