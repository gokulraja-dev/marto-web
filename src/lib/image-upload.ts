import { getErrorMessage, getErrorStatus } from '@/lib/errors'

// Mirrors the backend upload rules (marto-api `utils/storage.py` and the sellers service).
// The backend stays authoritative; this only saves a round trip for obvious mistakes.
export const MAX_IMAGE_MB = 15
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const IMAGE_ACCEPT = ALLOWED_IMAGE_TYPES.join(',')
export const MAX_GALLERY_IMAGES = 10

/** One problem per bad file, e.g. `photo.gif: use a JPEG, PNG or WebP image`. */
export function checkImageFiles(files: File[]): string[] {
  const problems: string[] = []
  for (const f of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(f.type)) {
      problems.push(`${f.name}: use a JPEG, PNG or WebP image.`)
    } else if (f.size > MAX_IMAGE_BYTES) {
      problems.push(`${f.name}: is larger than ${MAX_IMAGE_MB} MB.`)
    } else if (f.size === 0) {
      problems.push(`${f.name}: the file is empty.`)
    }
  }
  return problems
}

/** Friendly message for a failed image upload; the backend's own detail wins where it has one. */
export function getUploadErrorMessage(error: unknown) {
  const status = getErrorStatus(error)
  if (status === 413) return `That image is larger than the ${MAX_IMAGE_MB} MB limit.`
  if (status === 422)
    return `The upload was rejected. Choose JPEG, PNG or WebP images up to ${MAX_IMAGE_MB} MB.`
  return getErrorMessage(error)
}
