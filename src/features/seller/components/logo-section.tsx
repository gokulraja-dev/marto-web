import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Photo } from '@/components/ui/photo'
import { getErrorMessage, getErrorStatus } from '@/lib/errors'
import { useDeleteSellerLogo, useUploadSellerLogo } from '../api/use-seller-profile'
import { IMAGE_ACCEPT, MAX_IMAGE_MB, checkImageFiles } from '../image-files'
import type { SellerProfile } from '../types'
import { getUploadErrorMessage } from '../upload-errors'

export function LogoSection({ profile }: { profile: SellerProfile }) {
  const upload = useUploadSellerLogo()
  const remove = useDeleteSellerLogo()
  const input = useRef<HTMLInputElement>(null)
  const busy = useRef(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const pending = upload.isPending || remove.isPending
  const hasLogo = Boolean(profile.logo_url)

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // lets the same file be chosen again after a failure
    if (!file || busy.current) return
    setNotice(undefined)
    const problems = checkImageFiles([file])
    if (problems.length > 0) return setError(problems[0])
    setError(undefined)
    busy.current = true
    upload.mutate(file, {
      onSuccess: () => setNotice(hasLogo ? 'Logo replaced.' : 'Logo uploaded.'),
      onError: (err) => setError(getUploadErrorMessage(err)),
      onSettled: () => (busy.current = false),
    })
  }

  function onRemove() {
    if (busy.current) return
    busy.current = true
    setError(undefined)
    setNotice(undefined)
    remove.mutate(undefined, {
      onSuccess: () => {
        setConfirming(false)
        setNotice('Logo removed.')
      },
      onError: (err) => {
        setConfirming(false)
        setError(
          getErrorStatus(err) === 404 ? 'The logo was already removed.' : getErrorMessage(err),
        )
      },
      onSettled: () => (busy.current = false),
    })
  }

  return (
    <section aria-labelledby="store-logo" className="surface p-5 sm:p-8">
      <h2 id="store-logo" className="text-xl font-semibold text-forest">
        Store logo
      </h2>
      <p className="mt-1 text-sm text-ink-muted">JPEG, PNG or WebP, up to {MAX_IMAGE_MB} MB.</p>

      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
        <Photo
          src={profile.logo_url}
          alt={hasLogo ? `${profile.business_name} logo` : 'No logo uploaded'}
          className="size-32 shrink-0 border border-line"
          fallback={
            <span className="font-mono text-xs uppercase tracking-widest text-forest/50">
              No logo
            </span>
          }
        />
        <div className="min-w-0">
          <input
            ref={input}
            type="file"
            accept={IMAGE_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-label="Choose logo image"
            onChange={onPick}
          />
          <div className="flex flex-wrap gap-3">
            <Button variant="accent" disabled={pending} onClick={() => input.current?.click()}>
              {upload.isPending ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <ImagePlus aria-hidden className="size-4" />
              )}
              {upload.isPending ? 'Uploading…' : hasLogo ? 'Replace logo' : 'Upload logo'}
            </Button>
            {hasLogo && !confirming && (
              <Button variant="outline" disabled={pending} onClick={() => setConfirming(true)}>
                <Trash2 aria-hidden className="size-4" /> Remove logo
              </Button>
            )}
          </div>
          {confirming && (
            <div role="group" aria-label="Confirm removing the logo" className="mt-4">
              <p className="text-sm font-medium text-forest">Remove your logo?</p>
              <div className="mt-2 flex gap-2">
                <Button variant="outline" size="sm" disabled={remove.isPending} onClick={onRemove}>
                  {remove.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
                  Yes, remove
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={remove.isPending}
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div role="status" aria-live="polite" className="empty:hidden">
        {notice && <p className="mt-5 text-sm text-forest">{notice}</p>}
      </div>
      {error && (
        <p role="alert" className="mt-5 text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  )
}
