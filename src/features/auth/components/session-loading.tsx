import { Loader2 } from 'lucide-react'

export function SessionLoading() {
  return (
    <div role="status" className="grid min-h-[50vh] place-items-center">
      <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-ink-muted">
        <Loader2 aria-hidden className="size-4 animate-spin" />
        Restoring your session…
      </p>
    </div>
  )
}
