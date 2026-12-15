import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

export type DialogPlacement = 'center' | 'left' | 'right'

interface Props {
  open: boolean
  /** Called on Escape, backdrop click and the close button (when `dismissible`). */
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  /** Keep the title for screen readers but do not show it (e.g. navigation sheets). */
  hideTitle?: boolean
  /** Sticky action row at the bottom (buttons). */
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  placement?: DialogPlacement
  /** False while an action is in flight: Escape/backdrop/close do nothing. */
  dismissible?: boolean
  /** Panel colour scheme; `dark` is used by the admin navigation sheet. */
  tone?: 'light' | 'dark'
  className?: string
  children?: ReactNode
}

const EXIT_MS = 180
const widths = { sm: 'sm:w-[26rem]', md: 'sm:w-[32rem]', lg: 'sm:w-[42rem]', xl: 'sm:w-[56rem]' }

/**
 * Modal built on the native <dialog>: the browser provides the focus trap, top layer, inert
 * background and Escape. We add enter/exit animation, backdrop-click dismissal and focus return.
 * The element marked `data-autofocus` receives focus on open, else the panel's first control.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  hideTitle,
  footer,
  size = 'md',
  placement = 'center',
  dismissible = true,
  tone = 'light',
  className,
  children,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const descId = useId()
  const onCloseRef = useRef(onClose)
  const dismissibleRef = useRef(dismissible)
  useEffect(() => {
    onCloseRef.current = onClose
    dismissibleRef.current = dismissible
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) {
      returnFocus.current = document.activeElement as HTMLElement | null
      el.removeAttribute('data-closing')
      el.showModal()
      // React's autoFocus does not render the attribute, so mark the target with data-autofocus.
      el.querySelector<HTMLElement>('[data-autofocus]')?.focus()
      return
    }
    if (!open && el.open) {
      el.setAttribute('data-closing', '')
      const t = window.setTimeout(() => {
        el.close()
        el.removeAttribute('data-closing')
        returnFocus.current?.focus?.()
      }, EXIT_MS)
      return () => window.clearTimeout(t)
    }
  }, [open])

  // Escape fires `cancel`: route it through onClose so React state stays the source of truth.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onCancel = (e: Event) => {
      e.preventDefault()
      if (dismissibleRef.current) onCloseRef.current()
    }
    el.addEventListener('cancel', onCancel)
    return () => el.removeEventListener('cancel', onCancel)
  }, [])

  function onBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target !== e.currentTarget || !dismissible) return
    const r = e.currentTarget.getBoundingClientRect()
    const inside =
      e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    if (!inside) onClose()
  }

  const dark = tone === 'dark'
  const sheet = placement !== 'center'

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClick={onBackdropClick}
      className={cn(
        'flex-col overflow-hidden outline-none open:flex',
        dark ? 'bg-forest-950 text-ivory' : 'bg-paper text-charcoal',
        sheet
          ? cn(
              'fixed inset-y-0 m-0 h-dvh w-[22rem] max-w-[88vw] shadow-overlay',
              placement === 'left'
                ? 'left-0 rounded-r-3xl open:animate-sheet-in-left data-closing:animate-sheet-out-left'
                : 'right-0 left-auto rounded-l-3xl open:animate-sheet-in-right data-closing:animate-sheet-out-right',
            )
          : cn(
              'm-auto max-h-[min(88dvh,52rem)] w-[calc(100vw-2rem)] rounded-3xl shadow-overlay',
              'open:animate-dialog-in data-closing:animate-dialog-out',
              widths[size],
            ),
        className,
      )}
    >
      <div
        className={cn(
          'flex items-start justify-between gap-4 px-6 pt-6',
          hideTitle ? 'pb-0' : 'pb-4',
          sheet && hideTitle && 'absolute top-0 right-0 z-10 p-4',
        )}
      >
        <div className={cn('min-w-0', hideTitle && 'sr-only')}>
          <h2
            id={titleId}
            className={cn(
              'text-xl font-semibold tracking-tight',
              dark ? 'text-ivory' : 'text-forest',
            )}
          >
            {title}
          </h2>
          {description && (
            <div
              id={descId}
              className={cn(
                'mt-1.5 text-sm leading-relaxed',
                dark ? 'text-ivory/70' : 'text-ink-muted',
              )}
            >
              {description}
            </div>
          )}
        </div>
        {dismissible && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={cn(
              '-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-lg transition-colors',
              dark
                ? 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory'
                : 'text-ink-muted hover:bg-sage hover:text-forest',
            )}
          >
            <X aria-hidden className="size-5" />
          </button>
        )}
      </div>
      {children && (
        <div className={cn('min-h-0 flex-1 overflow-y-auto', sheet ? 'px-0' : 'px-6 pb-6')}>
          {children}
        </div>
      )}
      {footer && (
        <div
          className={cn(
            'flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end',
            dark ? 'border-ivory/10' : 'border-line bg-mist/60',
          )}
        >
          {footer}
        </div>
      )}
    </dialog>
  )
}
