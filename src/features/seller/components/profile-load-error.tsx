import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage } from '@/lib/errors'

export function ProfileLoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <EmptyState title="Couldn’t load your store profile" alert>
      {getErrorMessage(error)}{' '}
      <button onClick={onRetry} className="font-medium text-forest underline">
        Try again
      </button>
    </EmptyState>
  )
}
