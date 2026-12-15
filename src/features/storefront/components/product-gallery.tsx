import { useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Photo } from '@/components/ui/photo'
import { cn } from '@/lib/cn'
import type { ProductImage } from '@/features/products'

interface Props {
  images: ProductImage[]
  productName: string
  /** Seed for the artwork shown when the product has no photos. */
  seed: string
}

const arrow =
  'grid size-10 place-items-center rounded-full bg-paper/90 text-forest shadow-pop ring-1 ring-line backdrop-blur transition hover:bg-paper disabled:opacity-0'

/**
 * Large main image with previous/next controls (also ←/→ keys) and a thumbnail rail: vertical
 * beside the image on wide screens, horizontal below it on small ones. Primary image first.
 */
export function ProductGallery({ images, productName, seed }: Props) {
  const sorted = [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order,
  )
  const [index, setIndex] = useState(0)
  const count = sorted.length
  const current = sorted[Math.min(index, Math.max(count - 1, 0))]
  const go = (i: number) => setIndex((i + count) % count)

  function onKeyDown(e: KeyboardEvent) {
    if (count < 2) return
    if (e.key === 'ArrowRight') go(index + 1)
    else if (e.key === 'ArrowLeft') go(index - 1)
    else return
    e.preventDefault()
  }

  if (count === 0) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-card sm:aspect-square">
        <PatternArt seed={seed} />
        <p className="absolute inset-x-0 bottom-4 text-center text-xs font-medium text-forest/70">
          The seller hasn’t added photos yet
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:gap-4">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${productName} photos`}
        tabIndex={count > 1 ? 0 : undefined}
        onKeyDown={onKeyDown}
        className="group/gallery relative min-w-0 flex-1 rounded-[2rem]"
      >
        <Photo
          key={current.id}
          src={current.image_url}
          alt={current.caption || productName}
          radius="rounded-[2rem]"
          className="aspect-[4/5] w-full shadow-card sm:aspect-square"
          fallback={<PatternArt seed={seed} />}
        />
        {count > 1 && (
          <>
            <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous image"
                className={arrow}
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Next image"
                className={arrow}
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </div>
            <p
              aria-live="polite"
              className="absolute right-4 bottom-4 rounded-full bg-forest/85 px-2.5 py-1 font-mono text-xs text-ivory tabular-nums"
            >
              {index + 1} / {count}
            </p>
          </>
        )}
        {current.caption && (
          <p className="absolute bottom-4 left-4 max-w-[70%] truncate rounded-full bg-paper/90 px-3 py-1 text-xs text-forest shadow-card">
            {current.caption}
          </p>
        )}
      </div>

      {count > 1 && (
        <ul
          aria-label="Product images"
          className="scrollbar-none flex gap-2 overflow-x-auto p-1 lg:w-20 lg:flex-col lg:overflow-visible lg:p-0"
        >
          {sorted.map((img, i) => (
            <li key={img.id} className="w-18 shrink-0 lg:w-full">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1} of ${count}`}
                aria-current={i === index}
                className={cn(
                  'block w-full rounded-2xl p-0.5 ring-2 transition',
                  i === index
                    ? 'ring-forest'
                    : 'opacity-70 ring-transparent hover:opacity-100 hover:ring-line-strong',
                )}
              >
                <Photo
                  src={img.image_url}
                  alt=""
                  radius="rounded-[0.875rem]"
                  className="aspect-square w-full"
                  fallback={<PatternArt seed={`${seed}-${i}`} />}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
