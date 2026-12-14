import { cn } from '@/lib/cn'

export interface NoticeState {
  message: string
  kind: 'success' | 'error'
}

/** Polite live region for action results; errors are announced assertively. */
export function Notice({ notice }: { notice?: NoticeState }) {
  return (
    <div
      role={notice?.kind === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className="empty:hidden"
    >
      {notice && (
        <p
          className={cn(
            'rounded-xl border px-4 py-3 text-sm',
            notice.kind === 'error'
              ? 'border-danger/40 bg-danger/5 text-danger'
              : 'border-lime-600/40 bg-lime/30 text-forest',
          )}
        >
          {notice.message}
        </p>
      )}
    </div>
  )
}
