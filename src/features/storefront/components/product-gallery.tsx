import { useState } from 'react'
import { Photo } from '@/components/ui/photo'
import { cn } from '@/lib/cn'
import type { ProductImage } from '@/features/products'

interface Props {
  images: ProductImage[]
  productName: string
}

/** Main image plus thumbnails. Primary image first, then by display order. */
export function ProductGallery({ images, productName }: Props) {
  const sorted = [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order,
  )
  const [index, setIndex] = useState(0)
  const current = sorted[index]

  return (
    <div>
      <Photo
        key={current?.id}
        src={current?.image_url}
        alt={current?.caption || productName}
        className="aspect-square w-full rounded-2xl border border-line shadow-card"
      />
      {sorted.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:gap-3" aria-label="Product images">
          {sorted.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1} of ${sorted.length}`}
                aria-current={i === index}
                className={cn(
                  'block w-full overflow-hidden rounded-xl p-0.5 ring-2 transition',
                  i === index
                    ? 'ring-forest'
                    : 'opacity-75 ring-transparent hover:opacity-100 hover:ring-line',
                )}
              >
                <Photo src={img.image_url} alt="" className="aspect-square w-full rounded-[10px]" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
