import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone =
  'neutral' | 'forest' | 'lime' | 'success' | 'warning' | 'danger' | 'info' | 'outline'

const tones: Record<BadgeTone, { pill: string; dot: string }> = {
  neutral: { pill: 'bg-mist text-charcoal ring-line', dot: 'bg-ink-subtle' },
  forest: { pill: 'bg-forest text-ivory ring-forest', dot: 'bg-lime' },
  lime: { pill: 'bg-lime-200 text-forest ring-lime-600/60', dot: 'bg-forest' },
  success: { pill: 'bg-success-soft text-success ring-success/20', dot: 'bg-success' },
  warning: { pill: 'bg-warning-soft text-warning ring-warning/20', dot: 'bg-warning' },
  danger: { pill: 'bg-danger-soft text-danger ring-danger/20', dot: 'bg-danger' },
  info: { pill: 'bg-info-soft text-info ring-info/20', dot: 'bg-info' },
  outline: { pill: 'bg-paper text-forest ring-line-strong', dot: 'bg-forest' },
}

interface Props {
  tone?: BadgeTone
  /** Leading status dot. */
  dot?: boolean
  size?: 'sm' | 'md'
  className?: string
  children: ReactNode
}

/** Pill label for statuses and counts. Text carries the meaning; colour only reinforces it. */
export function Badge({ tone = 'neutral', dot, size = 'md', className, children }: Props) {
  const t = tones[tone]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ring-1 ring-inset',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        t.pill,
        className,
      )}
    >
      {dot && <span aria-hidden className={cn('size-1.5 rounded-full', t.dot)} />}
      {children}
    </span>
  )
}
