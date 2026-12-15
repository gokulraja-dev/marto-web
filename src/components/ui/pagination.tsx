import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  page: number
  totalPages: number
  /** URL for a page (pagination lives in the URL so it can be shared and restored). */
  hrefFor: (page: number) => string
  className?: string
}

/** 1 … 4 5 6 … 12 — current ±1, first and last. */
function pagesToShow(page: number, total: number): (number | 'gap')[] {
  const set = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total))
  const sorted = [...set].sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('gap')
    out.push(p)
  })
  return out
}

const cell =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-medium tabular-nums transition-colors'

export function Pagination({ page, totalPages, hrefFor, className }: Props) {
  if (totalPages <= 1) return null
  const prev = page > 1 ? hrefFor(page - 1) : undefined
  const next = page < totalPages ? hrefFor(page + 1) : undefined
  return (
    <nav
      aria-label="Pagination"
      className={cn('flex items-center justify-center gap-1', className)}
    >
      {prev ? (
        <Link
          to={prev}
          className={cn(cell, 'gap-1 text-forest hover:bg-sage')}
          aria-label="Previous page"
        >
          <ChevronLeft aria-hidden className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </Link>
      ) : (
        <span className={cn(cell, 'gap-1 text-ink-subtle')} aria-hidden>
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </span>
      )}
      <ol className="flex items-center gap-1">
        {pagesToShow(page, totalPages).map((p, i) =>
          p === 'gap' ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-ink-subtle">
              …
            </li>
          ) : (
            <li key={p} className={cn(p !== page && Math.abs(p - page) > 1 && 'hidden sm:block')}>
              <Link
                to={hrefFor(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
                className={cn(
                  cell,
                  p === page ? 'bg-forest text-ivory' : 'text-forest hover:bg-sage',
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}
      </ol>
      {next ? (
        <Link
          to={next}
          className={cn(cell, 'gap-1 text-forest hover:bg-sage')}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span className={cn(cell, 'gap-1 text-ink-subtle')} aria-hidden>
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  )
}
