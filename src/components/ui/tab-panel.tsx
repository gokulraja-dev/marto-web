import type { ReactNode } from 'react'

/** Panel for `Tabs`: render only the selected one. */
export function TabPanel({
  tabsId,
  value,
  children,
  className,
}: {
  tabsId: string
  value: string
  children: ReactNode
  className?: string
}) {
  return (
    <div
      role="tabpanel"
      id={`${tabsId}-panel-${value}`}
      aria-labelledby={`${tabsId}-tab-${value}`}
      tabIndex={0}
      className={className}
    >
      {children}
    </div>
  )
}
