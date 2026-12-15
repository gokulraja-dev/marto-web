import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { productGridClass } from '../grid-class'

export function ProductGridSkeleton({
  count = 10,
  className,
}: {
  count?: number
  className?: string
}) {
  return (
    <ul aria-hidden className={cn(productGridClass, className)}>
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <Skeleton className="aspect-[4/5] rounded-2xl" />
          <Skeleton className="mt-4 h-3 w-1/3" />
          <Skeleton className="mt-2.5 h-4 w-4/5" />
          <Skeleton className="mt-4 h-5 w-1/2" />
        </li>
      ))}
    </ul>
  )
}
