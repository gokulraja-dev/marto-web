import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Photo } from '@/components/ui/photo'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import {
  useDeleteSellerImage,
  useSellerImages,
  useUploadSellerImages,
} from '../api/use-seller-profile'
import { IMAGE_ACCEPT, MAX_GALLERY_IMAGES, MAX_IMAGE_MB, checkImageFiles } from '../image-files'
import { getUploadErrorMessage } from '../upload-errors'

export function GallerySection() {
  const { data: images, isPending, isError, error, refetch } = useSellerImages()
  const upload = useUploadSellerImages()
  const remove = useDeleteSellerImage()
  const input = useRef<HTMLInputElement>(null)
  const busy = useRef(false)
  const [confirmId, setConfirmId] = useState<number>()
  const [problems, setProblems] = useState<string[]>([])
  const [notice, setNotice] = useState<string>()
  const count = images?.length ?? 0
  const pending = upload.isPending || remove.isPending

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0 || busy.current) return
    setNotice(undefined)
    const bad = checkImageFiles(files)
    if (bad.length > 0) return setProblems(bad)
    if (count + files.length > MAX_GALLERY_IMAGES) {
      return setProblems([
        `The gallery holds up to ${MAX_GALLERY_IMAGES} images. You have ${count} and chose ${files.length}.`,
      ])
    }
    setProblems([])
    busy.current = true
    upload.mutate(files, {
      onSuccess: (created) =>
        setNotice(created.length === 1 ? '1 image added.' : `${created.length} images added.`),
      onError: (err) => setProblems([getUploadErrorMessage(err)]),
      onSettled: () => (busy.current = false),
    })
  }

  function onDelete(id: number) {
    if (busy.current) return
    busy.current = true
    setProblems([])
    setNotice(undefined)
    remove.mutate(id, {
      onSuccess: () => setNotice('Image deleted.'),
      onError: (err) =>
        setProblems([
          getErrorStatus(err) === 404
            ? 'That image was already deleted. The gallery was refreshed.'
            : getErrorMessage(err),
        ]),
      onSettled: () => {
        busy.current = false
        setConfirmId(undefined)
      },
    })
  }

  return (
    <section aria-labelledby="store-gallery" className="surface p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="store-gallery" className="text-xl font-semibold text-forest">
            Store gallery
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Up to {MAX_GALLERY_IMAGES} images · JPEG, PNG or WebP · {MAX_IMAGE_MB} MB each
            {images && ` · ${count} of ${MAX_GALLERY_IMAGES} used`}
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
            aria-label="Choose gallery images"
            onChange={onPick}
          />
          <Button
            variant="accent"
            disabled={pending || !images || count >= MAX_GALLERY_IMAGES}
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

      <div className="mt-6">
        {isPending ? (
          <div
            aria-hidden
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
          >
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-square animate-pulse rounded-lg bg-sage" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState title="Couldn’t load your gallery" alert>
            {getErrorMessage(error)}{' '}
            <button onClick={() => void refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        ) : count === 0 ? (
          <EmptyState title="No gallery images yet">
            Add photos of your business, products or premises.
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {images.map((img, i) => (
              <li key={img.id} className="min-w-0">
                <Photo
                  src={img.image_url}
                  alt={`Gallery image ${i + 1}`}
                  className="aspect-square border border-line"
                />
                {confirmId === img.id ? (
                  <div
                    role="group"
                    aria-label={`Confirm deleting gallery image ${i + 1}`}
                    className="mt-2"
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
                        disabled={remove.isPending}
                        onClick={() => setConfirmId(undefined)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    disabled={pending}
                    aria-label={`Delete gallery image ${i + 1}`}
                    onClick={() => setConfirmId(img.id)}
                  >
                    <Trash2 aria-hidden className="size-4" /> Delete
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
