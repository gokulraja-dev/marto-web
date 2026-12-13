import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getErrorStatus } from '@/lib/errors'
import { useAuthStore } from '@/stores/auth-store'
import type { SellerProfile } from '../types'
import {
  createSellerProfile,
  deleteSellerImage,
  deleteSellerLogo,
  fetchSellerImages,
  fetchSellerProfile,
  updateSellerProfile,
  uploadSellerImages,
  uploadSellerLogo,
} from './seller-api'

export const SELLER_PROFILE_KEY = ['seller', 'profile'] as const
export const SELLER_IMAGES_KEY = ['seller', 'images'] as const

function useIsSeller() {
  return useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'SELLER')
}

/**
 * The signed-in seller's profile. A 404 error means "no profile yet" (onboarding); callers
 * must check `isNotFound(error)` and treat every other error as a failure.
 */
export function useSellerProfile() {
  return useQuery({
    queryKey: SELLER_PROFILE_KEY,
    queryFn: fetchSellerProfile,
    enabled: useIsSeller(),
  })
}

/** The gallery. Only mount this once the profile exists (the endpoint 404s without one). */
export function useSellerImages() {
  return useQuery({
    queryKey: SELLER_IMAGES_KEY,
    queryFn: fetchSellerImages,
    enabled: useIsSeller(),
  })
}

/** Creates the profile and puts the response straight into the cache. */
export function useCreateSellerProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createSellerProfile,
    onSuccess: (profile) => queryClient.setQueryData(SELLER_PROFILE_KEY, profile),
    // 409: a profile already exists (e.g. created in another tab), so load it. Other errors
    // must not refetch: with no cached profile that would swap the form for a skeleton and
    // discard what the seller typed.
    onError: (error) => {
      if (getErrorStatus(error) === 409)
        void queryClient.invalidateQueries({ queryKey: SELLER_PROFILE_KEY })
    },
  })
}

// Update, logo upload and logo removal all answer with the full `SellerResponse`, so the
// profile cache is replaced directly instead of refetched.
function useProfileMutation<TVariables>(mutationFn: (v: TVariables) => Promise<SellerProfile>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (profile) => queryClient.setQueryData(SELLER_PROFILE_KEY, profile),
    // 404 on logo removal means it was already gone; resync rather than trust a stale cache.
    onError: (error) => {
      if (getErrorStatus(error) === 404)
        void queryClient.invalidateQueries({ queryKey: SELLER_PROFILE_KEY })
    },
  })
}

export const useUpdateSellerProfile = () => useProfileMutation(updateSellerProfile)
export const useUploadSellerLogo = () => useProfileMutation(uploadSellerLogo)
export const useDeleteSellerLogo = () => useProfileMutation(deleteSellerLogo)

// Gallery changes refetch the list afterwards, also on error (e.g. a stale 404 or the 10-image
// limit reached from another tab), so the grid always reflects the server.
function useGalleryMutation<TVariables, TResult>(mutationFn: (v: TVariables) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SELLER_IMAGES_KEY }),
  })
}

export const useUploadSellerImages = () => useGalleryMutation(uploadSellerImages)
export const useDeleteSellerImage = () => useGalleryMutation(deleteSellerImage)
