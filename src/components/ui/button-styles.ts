import { cn } from '@/lib/cn'

export type ButtonVariant =
  | 'primary' // forest: the main action on light surfaces
  | 'accent' // lime: the main action on forest/dark surfaces, or one hero CTA
  | 'secondary' // sage fill: secondary actions
  | 'outline' // hairline: tertiary actions
  | 'ghost' // text-only: toolbars, inline actions
  | 'danger' // destructive confirmations
  | 'inverse' // ivory on dark surfaces (admin sidebar, forest panels)
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-forest text-ivory shadow-[0_1px_0_rgb(255_255_255/0.12)_inset,0_1px_2px_rgb(10_31_25/0.2)] hover:bg-forest-700 active:bg-forest-900',
  accent: 'bg-lime text-forest shadow-sm hover:bg-lime-600 active:bg-lime-600',
  secondary: 'bg-sage text-forest hover:bg-sage-200 active:bg-sage-200',
  outline:
    'border border-line-strong bg-paper text-forest shadow-xs hover:border-forest/50 hover:bg-sage/40 active:bg-sage',
  ghost: 'text-forest hover:bg-sage/80 active:bg-sage',
  danger: 'bg-danger text-white shadow-sm hover:bg-danger/90 active:bg-danger',
  inverse: 'bg-ivory text-forest hover:bg-white active:bg-sage',
}
const sizes: Record<ButtonSize, string> = {
  xs: 'h-8 px-3 text-[13px]',
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-7 text-base',
}
const radii: Record<ButtonSize, string> = {
  xs: 'rounded-md',
  sm: 'rounded-lg',
  md: 'rounded-lg',
  lg: 'rounded-xl',
}
const iconSizes: Record<ButtonSize, string> = {
  xs: 'size-8',
  sm: 'size-9',
  md: 'size-11',
  lg: 'size-13',
}

export interface StyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Fully rounded. Use this instead of passing `rounded-full` (cn() does not resolve conflicts). */
  pill?: boolean
}

const base = cn(
  'inline-flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap select-none',
  'transition duration-200 ease-out-soft active:translate-y-px',
  'disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none',
  '[&_svg]:shrink-0',
)

/** Button look for non-button elements, e.g. `<Link className={buttonStyles({ size: 'sm' })}>`. */
export function buttonStyles({ variant = 'primary', size = 'md', pill }: StyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], pill ? 'rounded-full' : radii[size])
}

/** Square icon-only button look. Always pair with an accessible label. */
export function iconButtonStyles({ variant = 'ghost', size = 'md', pill }: StyleOptions = {}) {
  return cn(base, variants[variant], iconSizes[size], pill ? 'rounded-full' : radii[size])
}
