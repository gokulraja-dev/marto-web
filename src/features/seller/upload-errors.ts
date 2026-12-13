import { getErrorMessage, getErrorStatus } from '@/lib/errors'

/** Friendly message for a failed image upload; the backend's own detail wins where it has one. */
export function getUploadErrorMessage(error: unknown) {
  const status = getErrorStatus(error)
  if (status === 413) return 'That image is larger than the 5 MB limit.'
  if (status === 422) return 'The upload was rejected. Choose JPEG, PNG or WebP images up to 5 MB.'
  return getErrorMessage(error)
}
