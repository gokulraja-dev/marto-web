import { Photo } from '@/components/ui/photo'

/** Small square: the primary image, or the name's initial. */
export function DomainThumb({
  domain,
  className = 'size-12',
}: {
  domain: { name: string; primary_image: string | null }
  className?: string
}) {
  return (
    <Photo
      src={domain.primary_image}
      alt=""
      className={`${className} shrink-0 rounded-xl border border-line`}
      fallback={
        <span className="text-base font-semibold text-forest/60">
          {domain.name.charAt(0).toUpperCase()}
        </span>
      }
    />
  )
}
