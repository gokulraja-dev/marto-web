import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { cn } from '@/lib/cn'

interface Props {
  page: number
  totalPages: number
  /** Builds the URL for a page number; the page lives in the query string. */
  hrefFor: (page: number) => string
}

function Step({ to, children }: { to: string | null; children: ReactNode }) {
  const className = buttonStyles({ variant: 'outline', size: 'sm' })
  // An unavailable step is plain text, not a dead link.
  return to ? (
    <Link to={to} className={className}>
      {children}
    </Link>
  ) : (
    <span aria-disabled="true" className={cn(className, 'opacity-50')}>
      {children}
    </span>
  )
}

export function OrdersPagination({ page, totalPages, hrefFor }: Props) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="Orders pages" className="mt-10 flex items-center justify-between gap-4">
      <Step to={page > 1 ? hrefFor(page - 1) : null}>
        <ArrowLeft aria-hidden className="size-4" /> Previous
      </Step>
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted" aria-live="polite">
        Page {page} of {totalPages}
      </p>
      <Step to={page < totalPages ? hrefFor(page + 1) : null}>
        Next <ArrowRight aria-hidden className="size-4" />
      </Step>
    </nav>
  )
}
