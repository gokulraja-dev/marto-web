import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  icon?: LucideIcon
  /** Navigates when given; otherwise a button calling `onSelect`. */
  to?: string
  onSelect?: () => void
  disabled?: boolean
  tone?: 'default' | 'danger'
  /** Right-aligned extra (count, shortcut). */
  trailing?: ReactNode
  children: ReactNode
}

const cls = (tone: Props['tone']) =>
  cn(
    'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium outline-none transition-colors',
    'focus-visible:outline-none disabled:opacity-50 aria-disabled:opacity-50',
    tone === 'danger'
      ? 'text-danger hover:bg-danger-soft focus:bg-danger-soft'
      : 'text-charcoal hover:bg-sage/70 focus:bg-sage/70',
  )

/** Item inside `DropdownMenu`. */
export function MenuItem({
  icon: Icon,
  to,
  onSelect,
  disabled,
  tone = 'default',
  trailing,
  children,
}: Props) {
  const inner = (
    <>
      {Icon && (
        <Icon
          aria-hidden
          className={cn('size-4', tone === 'danger' ? 'text-danger' : 'text-ink-muted')}
        />
      )}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing}
    </>
  )
  return to ? (
    <Link role="menuitem" to={to} onClick={onSelect} tabIndex={-1} className={cls(tone)}>
      {inner}
    </Link>
  ) : (
    <button
      role="menuitem"
      type="button"
      tabIndex={-1}
      onClick={onSelect}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      className={cls(tone)}
    >
      {inner}
    </button>
  )
}
