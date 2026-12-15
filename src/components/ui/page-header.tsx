import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  title: ReactNode
  eyebrow?: string
  description?: ReactNode
  /** Primary/secondary actions, right-aligned on wide screens. */
  actions?: ReactNode
  /** Above the eyebrow: back link or breadcrumbs. */
  before?: ReactNode
  /** Below the description: meta chips, tabs. */
  children?: ReactNode
  className?: string
}

/** The page's h1 block. One per page. */
export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
  before,
  children,
  className,
}: Props) {
  return (
    <header className={cn('space-y-5', className)}>
      {before}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-3xl">
          {eyebrow && (
            <p className="eyebrow flex items-center gap-2.5">
              <span aria-hidden className="h-1.5 w-5 rounded-full bg-lime" />
              {eyebrow}
            </p>
          )}
          <h1 className={cn('text-headline font-semibold text-forest', eyebrow && 'mt-3')}>
            {title}
          </h1>
          {description && (
            <div className="mt-3 text-base leading-relaxed text-ink-muted">{description}</div>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 md:justify-end">{actions}</div>
        )}
      </div>
      {children}
    </header>
  )
}
