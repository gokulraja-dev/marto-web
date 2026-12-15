import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { mediaUrl } from '@/lib/config'

interface PhotoProps {
  /** API image path (e.g. `/media/...`). Missing or broken images show the fallback. */
  src?: string | null
  alt: string
  /** Shown when there is no image. Defaults to a quiet "No photo yet" label. */
  fallback?: ReactNode
  /** Size/aspect classes, e.g. `aspect-[4/5]`. Reserves space so layout never shifts. */
  className?: string
  /** Corner radius class. Set it here, not in className: cn() does not resolve conflicts. */
  radius?: string
}

/** Image frame used for product, domain and seller imagery. Zooms slightly inside a `group`. */
export function Photo({ src, alt, fallback, className, radius = 'rounded-xl' }: PhotoProps) {
  const url = mediaUrl(src)
  const [failedUrl, setFailedUrl] = useState<string>()
  const showImage = url && failedUrl !== url

  return (
    <div className={cn('relative overflow-hidden bg-sage', radius, className)}>
      {showImage ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          onError={() => setFailedUrl(url)}
          className="size-full object-cover transition-transform duration-500 ease-out-soft group-hover:scale-105"
        />
      ) : (
        <div
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
          className="grid size-full place-items-center"
        >
          {fallback ?? (
            <span className="font-mono text-[11px] uppercase tracking-widest text-forest/50">
              No photo yet
            </span>
          )}
        </div>
      )}
    </div>
  )
}
