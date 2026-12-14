import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Loader2, Star, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Photo } from '@/components/ui/photo'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { IMAGE_ACCEPT, MAX_IMAGE_MB, checkImageFiles } from '../../image-files'
import { getUploadErrorMessage } from '../../upload-errors'
import {
  useDeleteProductImage,
  useProductImages,
  useSetPrimaryProductImage,
  useUploadProductImages,
} from '../api/use-products'

function focusLater(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus())
}

export const MAX_PRODUCT_IMAGES = 5

/**
 * Product images. The first image ever uploaded becomes primary. Deleting the primary does NOT
 * promote another image: until the seller picks one, the product has no primary image.
 */
export function ProductImagesSection({ productId }: { productId: number }) {
  const { data: images, isPending, isError, error, refetch } = useProductImages(productId)
  const upload = useUploadProductImages()
  const remove = useDeleteProductImage()
  const makePrimary = useSetPrimaryProductImage()
  const input = useRef<HTMLInputElement>(null)
  const busy = useRef(false)
  const [confirmId, setConfirmId] = useState<number>()
  const [problems, setProblems] = useState<string[]>([])
  const [notice, setNotice] = useState<string>()
  const count = images?.length ?? 0
  const pending = upload.isPending || remove.isPending || makePrimary.isPending
  const hasPrimary = images?.some((i) => i.is_primary) ?? false

  function done(message?: string) {
    busy.current = false
    setConfirmId(undefined)
    setNotice(message)
  }

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0 || busy.current) return
    setNotice(undefined)
    const bad = checkImageFiles(files)
    if (bad.length > 0) return setProblems(bad)
    if (count + files.length > MAX_PRODUCT_IMAGES) {
      return setProblems([
        `A product can have up to ${MAX_PRODUCT_IMAGES} images. It has ${count} and you chose ${files.length}.`,
      ])
    }
    setProblems([])
    busy.current = true
    upload.mutate(
      { productId, files },
      {
        onSuccess: (created) =>
          done(created.length === 1 ? '1 image added.' : `${created.length} images added.`),
        onError: (err) => {
          done()
          setProblems([getUploadErrorMessage(err)])
        },
      },
    )
  }

  function failure(err: unknown, gone: string) {
    done()
    setProblems([getErrorStatus(err) === 404 ? gone : getErrorMessage(err)])
  }

  function onDelete(imageId: number) {
    if (busy.current) return
    busy.current = true
    setProblems([])
    setNotice(undefined)
    remove.mutate(
      { productId, imageId },
      {
        onSuccess: () => {
          done('Image deleted.')
          focusLater('add-product-images')
        },
        onError: (e) => failure(e, 'That image was already deleted. The list was refreshed.'),
      },
    )
  }

  function onPrimary(imageId: number) {
    if (busy.current) return
    busy.current = true
    setProblems([])
    setNotice(undefined)
    makePrimary.mutate(
      { productId, imageId },
      {
        onSuccess: () => done('Primary image updated.'),
        onError: (e) => failure(e, 'That image no longer exists. The list was refreshed.'),
      },
    )
  }

  return (
    <section aria-labelledby="product-images" className="surface p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="product-images" className="text-xl font-semibold text-forest">
            Images
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Up to {MAX_PRODUCT_IMAGES} images · JPEG, PNG or WebP · {MAX_IMAGE_MB} MB each
            {images && ` · ${count} of ${MAX_PRODUCT_IMAGES} used`}
          </p>
        </div>
        <div>
          <input
            ref={input}
            type="file"
            multiple
            accept={IMAGE_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-label="Choose product images"
            onChange={onPick}
          />
          <Button
            id="add-product-images"
            variant="accent"
            disabled={pending || !images || count >= MAX_PRODUCT_IMAGES}
            onClick={() => input.current?.click()}
          >
            {upload.isPending ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <ImagePlus aria-hidden className="size-4" />
            )}
            {upload.isPending ? 'Uploading…' : 'Add images'}
          </Button>
        </div>
      </div>

      <div role="status" aria-live="polite" className="empty:hidden">
        {notice && <p className="mt-5 text-sm text-forest">{notice}</p>}
      </div>
      {problems.length > 0 && (
        <ul role="alert" className="mt-5 space-y-1 text-sm text-danger">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {images && count > 0 && !hasPrimary && (
        <p className="mt-5 surface-muted px-4 py-3 text-sm text-forest">
          This product has no primary image. Choose one with “Make primary”; buyers see a
          placeholder until you do.
        </p>
      )}

      <div className="mt-6">
        {isPending ? (
          <div
            aria-hidden
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6"
          >
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-square animate-pulse rounded-lg bg-sage" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState title="Couldn’t load the images" alert>
            {getErrorMessage(error)}{' '}
            <button onClick={() => void refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        ) : count === 0 ? (
          <EmptyState title="No images yet">
            The first image you add becomes the primary image.
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
            {images.map((img, i) => (
              <li key={img.id} className="min-w-0">
                <div className="relative">
                  <Photo
                    src={img.image_url}
                    alt={`Product image ${i + 1}${img.is_primary ? ' (primary)' : ''}`}
                    className="aspect-square border border-line"
                  />
                  {img.is_primary && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-lime px-2 py-0.5 font-mono text-[11px] uppercase tracking-widest text-forest">
                      <Star aria-hidden className="size-3" /> Primary
                    </span>
                  )}
                </div>
                {confirmId === img.id ? (
                  <div
                    role="group"
                    aria-label={`Confirm deleting product image ${i + 1}`}
                    className="mt-2"
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' && !remove.isPending) {
                        setConfirmId(undefined)
                        focusLater(`delete-image-${img.id}`)
                      }
                    }}
                  >
                    <p className="text-sm font-medium text-forest">Delete this image?</p>
                    <div className="mt-1.5 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={remove.isPending}
                        onClick={() => onDelete(img.id)}
                      >
                        {remove.isPending && (
                          <Loader2 aria-hidden className="size-4 animate-spin" />
                        )}
                        Delete
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        autoFocus
                        disabled={remove.isPending}
                        onClick={() => {
                          setConfirmId(undefined)
                          focusLater(`delete-image-${img.id}`)
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {!img.is_primary && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pending}
                        aria-label={`Make product image ${i + 1} primary`}
                        onClick={() => onPrimary(img.id)}
                      >
                        {makePrimary.isPending && makePrimary.variables?.imageId === img.id && (
                          <Loader2 aria-hidden className="size-4 animate-spin" />
                        )}
                        Make primary
                      </Button>
                    )}
                    <Button
                      id={`delete-image-${img.id}`}
                      variant="ghost"
                      size="sm"
                      disabled={pending}
                      aria-label={`Delete product image ${i + 1}`}
                      onClick={() => setConfirmId(img.id)}
                    >
                      <Trash2 aria-hidden className="size-4" /> Delete
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
