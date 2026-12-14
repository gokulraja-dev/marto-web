import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Loader2, Star, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Photo } from '@/components/ui/photo'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import {
  IMAGE_ACCEPT,
  MAX_GALLERY_IMAGES,
  MAX_IMAGE_MB,
  checkImageFiles,
  getUploadErrorMessage,
} from '@/lib/image-upload'
import {
  useDeleteDomainImage,
  useDomainImages,
  useSetPrimaryDomainImage,
  useUploadDomainImages,
} from '../api/use-admin'

export function DomainImagesSection({
  domainId,
  domainName,
}: {
  domainId: number
  domainName: string
}) {
  const { data: images, isPending, isError, error, refetch } = useDomainImages(domainId)
  const upload = useUploadDomainImages()
  const remove = useDeleteDomainImage()
  const primary = useSetPrimaryDomainImage()
  const input = useRef<HTMLInputElement>(null)
  const busy = useRef(false)
  const [confirmId, setConfirmId] = useState<number>()
  const [problems, setProblems] = useState<string[]>([])
  const [notice, setNotice] = useState<string>()
  const count = images?.length ?? 0
  const working = upload.isPending || remove.isPending || primary.isPending

  function run<T>(start: (done: { ok: (m: string) => void; fail: (e: unknown) => void }) => T) {
    if (busy.current) return
    busy.current = true
    setProblems([])
    setNotice(undefined)
    start({
      ok: (m) => setNotice(m),
      fail: (e) =>
        setProblems([
          getErrorStatus(e) === 404
            ? 'That image no longer exists. The list was refreshed.'
            : getUploadErrorMessage(e),
        ]),
    })
  }
  const release = () => {
    busy.current = false
    setConfirmId(undefined)
  }

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return
    const bad = checkImageFiles(files)
    if (bad.length > 0) return setProblems(bad)
    if (count + files.length > MAX_GALLERY_IMAGES) {
      return setProblems([
        `A domain holds up to ${MAX_GALLERY_IMAGES} images. It has ${count}; you chose ${files.length}.`,
      ])
    }
    run(({ ok, fail }) =>
      upload.mutate(
        { id: domainId, files },
        {
          onSuccess: (c) => ok(c.length === 1 ? '1 image added.' : `${c.length} images added.`),
          onError: fail,
          onSettled: release,
        },
      ),
    )
  }

  return (
    <section aria-labelledby="domain-images" className="surface p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="domain-images" className="text-lg font-semibold text-forest">
            Images
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            The primary image represents {domainName} on the storefront. Up to {MAX_GALLERY_IMAGES}{' '}
            · JPEG, PNG or WebP · {MAX_IMAGE_MB} MB each{images && ` · ${count} used`}
          </p>
        </div>
        <input
          ref={input}
          type="file"
          multiple
          accept={IMAGE_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-label="Choose domain images"
          onChange={onPick}
        />
        <Button
          variant="accent"
          disabled={working || !images || count >= MAX_GALLERY_IMAGES}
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

      <div role="status" aria-live="polite" className="empty:hidden">
        {notice && <p className="mt-4 text-sm text-forest">{notice}</p>}
      </div>
      {problems.length > 0 && (
        <ul role="alert" className="mt-4 space-y-1 text-sm text-danger">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      <div className="mt-6">
        {isPending ? (
          <div aria-hidden className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-square animate-pulse rounded-xl bg-sage" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState title="Couldn’t load images" alert>
            {getErrorMessage(error)}{' '}
            <button onClick={() => void refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        ) : count === 0 ? (
          <EmptyState title="No images yet">
            Without an image, buyers see a monogram tile for this domain. The first image you add
            becomes the primary.
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
            {images.map((img, i) => (
              <li key={img.id} className="min-w-0">
                <div className="relative">
                  <Photo
                    src={img.image_url}
                    alt={`${domainName} image ${i + 1}`}
                    className="aspect-square border border-line"
                  />
                  {img.is_primary && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[11px] font-medium text-forest shadow-sm">
                      <Star aria-hidden className="size-3" /> Primary
                    </span>
                  )}
                </div>
                {confirmId === img.id ? (
                  <div role="group" aria-label={`Confirm deleting image ${i + 1}`} className="mt-2">
                    <p className="text-sm font-medium text-forest">Delete this image?</p>
                    <div className="mt-1.5 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={remove.isPending}
                        onClick={() =>
                          run(({ ok, fail }) =>
                            remove.mutate(
                              { id: domainId, imageId: img.id },
                              {
                                onSuccess: () => ok('Image deleted.'),
                                onError: fail,
                                onSettled: release,
                              },
                            ),
                          )
                        }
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
                  <div className="mt-2 flex flex-col items-start gap-0.5">
                    {!img.is_primary && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-2.5"
                        disabled={working}
                        aria-label={`Make image ${i + 1} primary`}
                        onClick={() =>
                          run(({ ok, fail }) =>
                            primary.mutate(
                              { id: domainId, imageId: img.id },
                              {
                                onSuccess: () => ok('Primary image updated.'),
                                onError: fail,
                                onSettled: release,
                              },
                            ),
                          )
                        }
                      >
                        <Star aria-hidden className="size-4" /> Primary
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="px-2.5 text-danger hover:bg-danger/10"
                      disabled={working}
                      aria-label={`Delete image ${i + 1}`}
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
