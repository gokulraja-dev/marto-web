import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { productGridClass } from '../grid-class'

export function ProductGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <ul className={cn(productGridClass, className)}>{children}</ul>
}
