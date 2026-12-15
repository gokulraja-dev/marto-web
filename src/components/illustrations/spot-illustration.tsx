import { useId } from 'react'
import {
  Bell,
  ImagePlus,
  Lock,
  MapPin,
  MessagesSquare,
  Package,
  PackageOpen,
  SearchX,
  ShoppingBag,
  Store,
  Tags,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'

export type SpotName =
  | 'orders'
  | 'bell'
  | 'chat'
  | 'cart'
  | 'search'
  | 'box'
  | 'store'
  | 'image'
  | 'map'
  | 'tags'
  | 'error'
  | 'lock'

const GLYPHS: Record<SpotName, LucideIcon> = {
  orders: Package,
  bell: Bell,
  chat: MessagesSquare,
  cart: ShoppingBag,
  search: SearchX,
  box: PackageOpen,
  store: Store,
  image: ImagePlus,
  map: MapPin,
  tags: Tags,
  error: TriangleAlert,
  lock: Lock,
}

/**
 * Small original spot illustration for empty/error states: a soft organic backdrop, a tilted
 * paper card behind, a front card carrying the glyph, and lime accents. Decorative only.
 */
/** `className` should include a size (default `size-36`). */
export function SpotIllustration({ name, className }: { name: SpotName; className?: string }) {
  const Glyph = GLYPHS[name]
  // useId contains characters that break url(#…) references; keep only safe ones.
  const gid = 'spot-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const alarm = name === 'error'
  return (
    <div aria-hidden className={cn('relative', className ?? 'size-36')}>
      <svg viewBox="0 0 144 144" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id={gid} cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="var(--color-sage)" />
            <stop offset="100%" stopColor="var(--color-sage)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M72 10c22 0 44 9 54 28s6 44-6 62-32 34-54 32-40-18-50-38S6 50 18 34 50 10 72 10Z"
          fill={`url(#${gid})`}
        />
        <circle cx="118" cy="30" r="5" fill="var(--color-lime)" />
        <circle cx="26" cy="112" r="3.5" fill="var(--color-forest)" opacity="0.25" />
        <path
          d="M112 104l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"
          fill={alarm ? 'var(--color-danger)' : 'var(--color-forest)'}
          opacity="0.5"
        />
        <path
          d="M30 34h14M37 27v14"
          stroke="var(--color-forest)"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.3"
        />
      </svg>
      <div className="absolute top-[30%] left-[28%] h-[44%] w-[44%] -rotate-12 rounded-2xl border border-line bg-paper/70 shadow-card" />
      <div
        className={cn(
          'absolute top-[24%] left-[30%] grid h-[48%] w-[48%] rotate-6 place-items-center rounded-2xl shadow-lift',
          alarm ? 'bg-danger-soft text-danger' : 'bg-forest text-lime',
        )}
      >
        <Glyph className="size-[42%]" strokeWidth={1.75} />
      </div>
    </div>
  )
}
