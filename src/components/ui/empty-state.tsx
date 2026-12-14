import type { ReactNode } from 'react'

interface Props {
  title: string
  children?: ReactNode
  /** Mark failures so screen readers announce them. */
  alert?: boolean
}

export function EmptyState({ title, children, alert }: Props) {
  return (
    <div
      role={alert ? 'alert' : undefined}
      className="rounded-2xl border border-dashed border-forest/25 bg-white/60 px-6 py-16 text-center"
    >
      <p className="text-lg font-medium text-forest">{title}</p>
      {children && <div className="mt-2 text-sm text-ink-muted">{children}</div>}
    </div>
  )
}
