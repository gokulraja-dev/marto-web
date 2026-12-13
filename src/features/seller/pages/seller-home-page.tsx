import { Link, Navigate } from 'react-router-dom'
import { BadgeCheck } from 'lucide-react'
import { Container } from '@/components/ui/container'
import { buttonStyles } from '@/components/ui/button-styles'
import { isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAuthStore } from '@/stores/auth-store'
import { useSellerProfile } from '../api/use-seller-profile'
import { ProfileLoadError } from '../components/profile-load-error'

/** Seller landing. Only a 404 from `/sellers/me` means "no profile": it sends them to onboarding. */
export function SellerHomePage() {
  useDocumentTitle('Seller dashboard')
  const firstname = useAuthStore((s) => s.user?.firstname)
  const { data: profile, isPending, isError, error, refetch } = useSellerProfile()

  if (isError && isNotFound(error)) return <Navigate to="/seller/profile" replace />

  return (
    <Container className="py-12 sm:py-16">
      {isPending ? (
        <div aria-hidden className="space-y-4">
          <div className="h-4 w-32 animate-pulse bg-sage" />
          <div className="h-12 w-full max-w-xl animate-pulse bg-sage" />
          <div className="mt-10 h-48 animate-pulse bg-sage" />
        </div>
      ) : isError ? (
        <ProfileLoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Welcome{firstname ? `, ${firstname}` : ''}
          </p>
          <h1 className="mt-3 break-words text-4xl font-semibold text-forest sm:text-5xl">
            {profile.business_name}
          </h1>
          <p className="mt-5 inline-flex items-center gap-2 bg-sage px-3 py-1.5 text-sm font-medium text-forest">
            <BadgeCheck aria-hidden className="size-4" /> Store profile is set up
          </p>

          <section
            aria-labelledby="coming-soon"
            className="mt-12 border border-dashed border-line px-6 py-12 text-center"
          >
            <h2 id="coming-soon" className="text-lg font-medium text-forest">
              More seller tools are on the way
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              This is a placeholder. Product, order and inventory management will appear here as
              they are built.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/seller/profile" className={buttonStyles({ variant: 'outline' })}>
                View store profile
              </Link>
              <Link to="/account/messages" className={buttonStyles({ variant: 'outline' })}>
                Open messages
              </Link>
            </div>
          </section>
        </>
      )}
    </Container>
  )
}
