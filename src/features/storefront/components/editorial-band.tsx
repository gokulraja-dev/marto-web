import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { Container } from '@/components/ui/container'
import { useAuthStore } from '@/stores/auth-store'

/** Closing call to action. Copy describes real features only (order requests, messaging). */
export function EditorialBand() {
  const status = useAuthStore((s) => s.status)
  const isBuyer = useAuthStore((s) => s.user?.role === 'BUYER')
  return (
    <Container className="py-16 sm:py-24">
      <div className="relative grid items-center gap-10 overflow-hidden rounded-[2.5rem] bg-lime px-6 py-12 sm:px-12 lg:grid-cols-2 lg:px-16 lg:py-16">
        <svg
          aria-hidden
          viewBox="0 0 300 300"
          className="pointer-events-none absolute -top-24 -right-24 size-[26rem] text-forest/10"
        >
          <circle cx="150" cy="150" r="140" fill="currentColor" />
        </svg>
        <div className="relative">
          <h2 className="text-headline font-semibold text-forest">
            Ask first. Order with confidence.
          </h2>
          <p className="mt-4 max-w-lg text-lg text-forest/75">
            Every order opens a conversation with the seller, so quantities, delivery and payment
            are agreed between the two of you.
          </p>
        </div>
        <div className="relative flex flex-wrap gap-3 lg:justify-end">
          {status === 'anonymous' ? (
            <>
              <Link to="/register" className={buttonStyles({ size: 'lg', pill: true })}>
                Create a buyer account <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link
                to="/login"
                className={buttonStyles({ variant: 'inverse', size: 'lg', pill: true })}
              >
                Sign in
              </Link>
            </>
          ) : isBuyer ? (
            <Link to="/account/orders" className={buttonStyles({ size: 'lg', pill: true })}>
              View my orders <ArrowRight aria-hidden className="size-4" />
            </Link>
          ) : (
            <Link to="/#products" className={buttonStyles({ size: 'lg', pill: true })}>
              Browse products <ArrowRight aria-hidden className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </Container>
  )
}
