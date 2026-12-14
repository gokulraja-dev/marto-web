import { cn } from '@/lib/cn'

type Variant = 'primary' | 'accent' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-forest text-ivory shadow-sm hover:bg-forest-700 active:bg-forest-900',
  accent: 'bg-lime text-forest shadow-sm hover:bg-lime-600 active:bg-lime-600',
  outline:
    'border border-forest/30 bg-white text-forest hover:border-forest hover:bg-sage/60 active:bg-sage',
  ghost: 'text-forest hover:bg-sage active:bg-sage/70',
}
const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-base',
}

export interface StyleOptions {
  variant?: Variant
  size?: Size
}

/** Button look for non-button elements, e.g. `<Link className={buttonStyles({ size: 'sm' })}>`. */
export function buttonStyles({ variant = 'primary', size = 'md' }: StyleOptions = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition duration-200',
    'active:translate-y-px disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none',
    variants[variant],
    sizes[size],
  )
}
