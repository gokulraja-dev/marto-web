import { useContext, type HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { FlushContainerContext } from './container-context'

/** Fluid page width for the buyer shell. Inside workspace shells it is flush (see context). */
export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const flush = useContext(FlushContainerContext)
  return (
    <div
      className={cn(
        flush ? 'w-full' : 'mx-auto w-full max-w-[112.5rem] px-5 sm:px-8 lg:w-[92%] lg:px-0',
        className,
      )}
      {...props}
    />
  )
}
