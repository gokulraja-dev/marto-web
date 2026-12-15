import { useRef, type KeyboardEvent } from 'react'
import { cn } from '@/lib/cn'

export interface TabItem<T extends string> {
  value: T
  label: string
  /** Optional count shown in a small pill. */
  count?: number
}

interface Props<T extends string> {
  /** Base id; panels use `${id}-panel-${value}` (see TabPanel). */
  id: string
  label: string
  items: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  variant?: 'pill' | 'underline'
  className?: string
}

/** WAI-ARIA tabs: arrow keys / Home / End move and select; only the active tab is tabbable. */
export function Tabs<T extends string>({
  id,
  label,
  items,
  value,
  onChange,
  variant = 'pill',
  className,
}: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  function onKeyDown(e: KeyboardEvent, index: number) {
    const last = items.length - 1
    const to =
      e.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : e.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : -1
    if (to < 0) return
    e.preventDefault()
    onChange(items[to].value)
    refs.current[to]?.focus()
  }

  const pill = variant === 'pill'
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        'scrollbar-none flex max-w-full overflow-x-auto',
        pill
          ? 'w-fit gap-1 rounded-xl bg-mist p-1 ring-1 ring-line ring-inset'
          : 'gap-6 border-b border-line',
        className,
      )}
    >
      {items.map((t, i) => {
        const selected = t.value === value
        return (
          <button
            key={t.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${t.value}`}
            aria-selected={selected}
            aria-controls={`${id}-panel-${t.value}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'flex shrink-0 items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors',
              pill
                ? cn(
                    'h-9 rounded-lg px-3.5',
                    selected
                      ? 'bg-paper text-forest shadow-card'
                      : 'text-ink-muted hover:text-forest',
                  )
                : cn(
                    '-mb-px h-11 border-b-2',
                    selected
                      ? 'border-forest text-forest'
                      : 'border-transparent text-ink-muted hover:text-forest',
                  ),
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-px text-[11px] tabular-nums',
                  selected ? 'bg-forest text-ivory' : 'bg-line/70 text-ink-muted',
                )}
              >
                {t.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
