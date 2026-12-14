import type { ReactNode } from 'react'

export function PageIntro({
  title,
  children,
  actions,
}: {
  title: string
  children?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold tracking-tight text-forest sm:text-3xl">{title}</h2>
        {children && (
          <p className="mt-1.5 max-w-2xl text-sm text-ink-muted sm:text-base">{children}</p>
        )}
      </div>
      {actions}
    </div>
  )
}
