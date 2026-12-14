import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[112.5rem] px-5 sm:px-8 lg:w-[92%] lg:px-0', className)}
      {...props}
    />
  )
}
