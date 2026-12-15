import { useCallback, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { useDismiss } from '@/lib/use-dismiss'

export interface MenuTriggerProps {
  ref: React.Ref<HTMLButtonElement>
  type: 'button'
  'aria-haspopup': 'menu'
  'aria-expanded': boolean
  'aria-controls': string
  onClick: () => void
  onKeyDown: (e: KeyboardEvent) => void
}

interface Props {
  /** Render the trigger button with these props spread on it. */
  trigger: (props: MenuTriggerProps) => ReactNode
  /** Menu content; call `close()` after an item acts. */
  children: (close: () => void) => ReactNode
  align?: 'start' | 'end'
  side?: 'bottom' | 'top'
  className?: string
}

const items = (menu: HTMLElement | null) =>
  Array.from(
    menu?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [],
  )

/** Keyboard-operable menu: Arrow keys, Home/End, Escape (returns focus), Tab closes. */
export function DropdownMenu({
  trigger,
  children,
  align = 'end',
  side = 'bottom',
  className,
}: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, root, close, button)

  function focusItem(index: 'first' | 'last' | number) {
    // Wait a frame so the menu is in the DOM after opening.
    requestAnimationFrame(() => {
      const list = items(menu.current)
      const i = index === 'first' ? 0 : index === 'last' ? list.length - 1 : index
      list[(i + list.length) % list.length]?.focus()
    })
  }

  function onTriggerKey(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      focusItem(e.key === 'ArrowDown' ? 'first' : 'last')
    }
  }

  function onMenuKey(e: KeyboardEvent) {
    const list = items(menu.current)
    const at = list.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown') focusItem(at + 1)
    else if (e.key === 'ArrowUp') focusItem(at - 1)
    else if (e.key === 'Home') focusItem('first')
    else if (e.key === 'End') focusItem('last')
    else if (e.key === 'Tab') return close()
    else return
    e.preventDefault()
  }

  return (
    <div ref={root} className="relative">
      {trigger({
        ref: button,
        type: 'button',
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': id,
        onClick: () => setOpen((v) => !v),
        onKeyDown: onTriggerKey,
      })}
      {open && (
        <div
          ref={menu}
          id={id}
          role="menu"
          onKeyDown={onMenuKey}
          className={cn(
            'absolute z-50 w-64 animate-pop-in rounded-2xl border border-line bg-paper p-1.5 shadow-pop',
            align === 'end' ? 'right-0' : 'left-0',
            side === 'bottom' ? 'top-full mt-2 origin-top' : 'bottom-full mb-2 origin-bottom',
            className,
          )}
        >
          {children(close)}
        </div>
      )}
    </div>
  )
}
