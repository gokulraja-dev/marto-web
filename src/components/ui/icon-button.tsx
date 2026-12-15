import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { iconButtonStyles, type StyleOptions } from './button-styles'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement>, StyleOptions {
  /** Required: icon buttons have no visible text. */
  label: string
}

export function IconButton({ label, variant, size, pill, className, type, ...props }: Props) {
  return (
    <button
      type={type ?? 'button'}
      aria-label={label}
      title={label}
      className={cn(iconButtonStyles({ variant, size, pill }), className)}
      {...props}
    />
  )
}
