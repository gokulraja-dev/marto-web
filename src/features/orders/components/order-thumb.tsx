import { Photo } from '@/components/ui/photo'
import { cn } from '@/lib/cn'
import { useDiscoveryProduct } from '@/features/products'

/**
 * Product photo for an order line. Orders store only `product_id`, so the image comes from the
 * public product endpoint (cached, shared with the product page). It is missing when the product
 * was deleted or deactivated; then a monogram tile is shown instead.
 */
export function OrderThumb({
  productId,
  name,
  className,
}: {
  productId: number | null
  name: string
  className?: string
}) {
  const { data } = useDiscoveryProduct(productId ?? undefined)
  return (
    <Photo
      src={data?.primary_image}
      alt=""
      className={cn('size-14 shrink-0 rounded-xl border border-line', className)}
      fallback={
        <span className="text-lg font-semibold text-forest/50">{name.charAt(0).toUpperCase()}</span>
      }
    />
  )
}
