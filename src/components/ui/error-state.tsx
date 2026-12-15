import type { ReactNode } from 'react'
import { Loader2, RotateCw } from 'lucide-react'
import { Button } from './button'
import { EmptyState } from './empty-state'

interface Props {
  title?: string
  children?: ReactNode
  onRetry?: () => void
  retrying?: boolean
  size?: 'default' | 'compact'
  className?: string
}

/** Retryable failure. 404s should use a not-found EmptyState instead. */
export function ErrorState({
  title = 'Something went wrong',
  children = 'Please check your connection and try again.',
  onRetry,
  retrying,
  size,
  className,
}: Props) {
  return (
    <EmptyState
      alert
      title={title}
      size={size}
      className={className}
      action={
        onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry} disabled={retrying}>
            {retrying ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <RotateCw aria-hidden className="size-4" />
            )}
            Try again
          </Button>
        )
      }
    >
      {children}
    </EmptyState>
  )
}
