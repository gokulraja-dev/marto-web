import { lazy, Suspense } from 'react'

const DesignSystemPage = lazy(() =>
  import('./design-system-page').then((m) => ({ default: m.DesignSystemPage })),
)

/** Development-only gallery route; loaded on demand and never referenced in production. */
export function DesignSystemRoute() {
  return (
    <Suspense fallback={null}>
      <DesignSystemPage />
    </Suspense>
  )
}
