import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useToastStore, type Toast, type ToastTone } from '@/stores/toast-store'

const DURATION = 5000
const tones: Record<ToastTone, { icon: LucideIcon; accent: string }> = {
  success: { icon: CheckCircle2, accent: 'text-success bg-success-soft' },
  info: { icon: Info, accent: 'text-info bg-info-soft' },
  warning: { icon: AlertTriangle, accent: 'text-warning bg-warning-soft' },
  danger: { icon: XCircle, accent: 'text-danger bg-danger-soft' },
}

function ToastCard({ toast }: { toast: Toast }) {
  const dismiss = useToastStore((s) => s.dismiss)
  const [paused, setPaused] = useState(false)
  const { icon: Icon, accent } = tones[toast.tone]

  useEffect(() => {
    if (paused) return
    const t = window.setTimeout(() => dismiss(toast.id), DURATION)
    return () => window.clearTimeout(t)
  }, [paused, dismiss, toast.id])

  return (
    <li
      role={toast.tone === 'danger' ? 'alert' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-auto flex w-full animate-toast-in items-start gap-3 rounded-2xl border border-line bg-paper p-3.5 pr-2.5 shadow-pop sm:w-[22rem]"
    >
      <span
        aria-hidden
        className={cn('grid size-8 shrink-0 place-items-center rounded-lg', accent)}
      >
        <Icon className="size-4.5" />
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <p className="text-sm font-medium text-forest">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-sm text-ink-muted">{toast.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss notification"
        className="grid size-7 shrink-0 place-items-center rounded-md text-ink-muted hover:bg-sage hover:text-forest"
      >
        <X aria-hidden className="size-4" />
      </button>
    </li>
  )
}

/** Mounted once in Providers. Polite live region; danger toasts announce as alerts. */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  return (
    <section aria-label="Notifications" aria-live="polite" className="pointer-events-none">
      <ol className="fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[70] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end lg:bottom-6">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} />
        ))}
      </ol>
    </section>
  )
}
