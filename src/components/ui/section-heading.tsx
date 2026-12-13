import type { ReactNode } from 'react'

interface Props {
  /** Id for the heading, so the section can reference it with aria-labelledby. */
  id?: string
  eyebrow: string
  title: string
  /** Optional right-aligned supporting content (counts, actions). */
  children?: ReactNode
}

export function SectionHeading({ id, eyebrow, title, children }: Props) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">{eyebrow}</p>
        <h2 id={id} className="mt-3 text-3xl font-semibold text-forest sm:text-4xl">
          {title}
        </h2>
      </div>
      {children}
    </div>
  )
}
