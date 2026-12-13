// Mirrors the backend upload rules (marto-api `utils/storage.py` and the sellers service).
// The backend stays authoritative; this only saves a round trip for obvious mistakes.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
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
      problems.push(`${f.name}: is larger than 5 MB.`)
    } else if (f.size === 0) {
      problems.push(`${f.name}: the file is empty.`)
    }
  }
  return problems
}
