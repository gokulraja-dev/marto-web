import { cn } from '@/lib/cn'

type Variant = 'primary' | 'accent' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-forest text-ivory hover:bg-forest-700',
  accent: 'bg-lime text-forest hover:bg-lime-600',
  outline: 'border border-forest text-forest hover:bg-sage',
  ghost: 'text-forest hover:bg-sage',
}
const sizes: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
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
    'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-200',
    'disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
  )
}
