import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { buttonStyles, type StyleOptions } from './button-styles'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement>, StyleOptions {}

export function Button({ variant, size, className, ...props }: Props) {
  return <button className={cn(buttonStyles({ variant, size }), className)} {...props} />
}
