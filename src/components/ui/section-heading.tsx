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
        <p className="eyebrow flex items-center gap-2.5">
          <span aria-hidden className="h-1.5 w-5 rounded-full bg-lime" />
          {eyebrow}
        </p>
        <h2 id={id} className="mt-3 max-w-3xl text-headline font-semibold text-forest">
          {title}
        </h2>
      </div>
      {children}
    </div>
  )
}
