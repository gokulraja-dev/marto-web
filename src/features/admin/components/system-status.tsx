import { cn } from '@/lib/cn'
import { useSystemHealth } from '../api/use-system-health'

/** Database connectivity as reported by `GET /health/db` (the only health data the API exposes). */
export function SystemStatus({ className }: { className?: string }) {
  const health = useSystemHealth()
  const state = health.isPending ? 'checking' : health.isSuccess ? 'ok' : 'down'
  const label = {
    checking: 'Checking database…',
    ok: 'Database operational',
    down: 'Database unreachable',
  }[state]
  return (
    <p
      role="status"
      className={cn(
        'inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium ring-1 ring-inset',
        state === 'ok' && 'bg-success-soft text-success ring-success/20',
        state === 'down' && 'bg-danger-soft text-danger ring-danger/20',
        state === 'checking' && 'bg-mist text-ink-muted ring-line',
        className,
      )}
    >
      <span className="relative flex size-2">
        {state === 'ok' && (
          <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-success/60" />
        )}
        <span
          aria-hidden
          className={cn(
            'relative size-2 rounded-full',
            state === 'ok' ? 'bg-success' : state === 'down' ? 'bg-danger' : 'bg-ink-subtle',
          )}
        />
      </span>
      {label}
    </p>
  )
}
