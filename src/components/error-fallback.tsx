import { Container } from '@/components/ui/container'
import { buttonStyles } from '@/components/ui/button-styles'

/**
 * Last-resort screen for an unexpected render error. It must not depend on the router, query
 * client or auth state (any of them may be what failed), so it uses a plain link and reload.
 */
export function ErrorFallback() {
  return (
    <main id="main">
      <Container className="py-24 sm:py-32">
        <div role="alert">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Error</p>
          <h1 className="mt-4 text-4xl font-semibold text-forest sm:text-5xl">
            Something went wrong
          </h1>
          <p className="mt-4 max-w-md text-ink-muted">
            An unexpected problem stopped this page from loading. Reloading usually fixes it. Your
            data is safe.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button type="button" className={buttonStyles({ size: 'lg' })} onClick={reload}>
            Reload page
          </button>
          <a href="/" className="font-medium text-forest underline underline-offset-4">
            Back to Discover
          </a>
        </div>
      </Container>
    </main>
  )
}

function reload() {
  window.location.reload()
}
