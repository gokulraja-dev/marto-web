import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/container'

export function NotFoundPage() {
  return (
    <Container className="py-24 sm:py-32">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">404</p>
      <h1 className="mt-4 text-4xl font-semibold text-forest sm:text-5xl">Page not found</h1>
      <p className="mt-4 max-w-md text-ink-muted">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link
        to="/"
        className="mt-8 inline-block rounded-md font-medium text-forest underline underline-offset-4"
      >
        Back to Discover
      </Link>
    </Container>
  )
}
