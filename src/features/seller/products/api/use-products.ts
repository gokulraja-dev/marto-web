import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import {
  createProduct,
  deleteProduct,
  deleteProductImage,
  fetchProductImages,
  fetchProducts,
  setPrimaryProductImage,
  updateProduct,
  uploadProductImages,
} from './product-api'

export const SELLER_PRODUCTS_KEY = ['seller', 'products'] as const
export const productImagesKey = (productId: number) =>
  ['seller', 'product-images', productId] as const

function useIsSeller() {
  return useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'SELLER')
}

export function useSellerProducts() {
  return useQuery({
    queryKey: SELLER_PRODUCTS_KEY,
    queryFn: fetchProducts,
    enabled: useIsSeller(),
  })
}

export function useProductImages(productId: number) {
  return useQuery({
    queryKey: productImagesKey(productId),
    queryFn: () => fetchProductImages(productId),
    enabled: useIsSeller(),
  })
}

interface Callbacks<T> {
  onSuccess?: (data: T) => void
  onError?: (error: unknown) => void
}
type Data<F extends (...args: never[]) => Promise<unknown>> = Awaited<ReturnType<F>>

// Product mutations refetch the list afterwards, also on error, so the list never keeps a
// stale price or stock (e.g. a 409 on a stock adjustment, or a 404 after deletion elsewhere).
// Nothing is changed optimistically: inventory only moves once the server confirms.
// Callbacks are hook-level so they still fire if the component unmounts (e.g. after a delete).
function useProductMutation<TVariables, TData>(
  mutationFn: (v: TVariables) => Promise<TData>,
  callbacks?: Callbacks<TData>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: callbacks?.onSuccess,
    onError: callbacks?.onError,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SELLER_PRODUCTS_KEY }),
  })
}

export const useCreateProduct = (c?: Callbacks<Data<typeof createProduct>>) =>
  useProductMutation(createProduct, c)
export const useUpdateProduct = (c?: Callbacks<Data<typeof updateProduct>>) =>
  useProductMutation(updateProduct, c)

export const useDeleteProduct = (c?: Callbacks<Data<typeof deleteProduct>>) =>
  useProductMutation(deleteProduct, c)

// Image mutations refetch that product's image list afterwards, also on error (e.g. the 5-image
// limit reached from another tab, or an image deleted elsewhere).
function useImageMutation<TVariables extends { productId: number }, TData>(
  mutationFn: (v: TVariables) => Promise<TData>,
  callbacks?: Callbacks<TData>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: callbacks?.onSuccess,
    onError: callbacks?.onError,
    onSettled: (_data, _error, variables) =>
      queryClient.invalidateQueries({ queryKey: productImagesKey(variables.productId) }),
  })
}

export const useUploadProductImages = (c?: Callbacks<Data<typeof uploadProductImages>>) =>
  useImageMutation(uploadProductImages, c)
export const useDeleteProductImage = (c?: Callbacks<Data<typeof deleteProductImage>>) =>
  useImageMutation(deleteProductImage, c)
export const useSetPrimaryProductImage = (c?: Callbacks<Data<typeof setPrimaryProductImage>>) =>
  useImageMutation(setPrimaryProductImage, c)
