import { useNavigate } from 'react-router-dom'
import { Container } from '@/components/ui/container'
import { isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useSellerProfile } from '../api/use-seller-profile'
import { ProfileLoadError } from '../components/profile-load-error'
import { BusinessInfoSection } from '../components/business-info-section'
import { GallerySection } from '../components/gallery-section'
import { LogoSection } from '../components/logo-section'
import { SellerProfileForm } from '../components/seller-profile-form'

/** Onboarding form when no profile exists (404), otherwise a read-only view. */
export function SellerProfilePage() {
  useDocumentTitle('Store profile')
  const navigate = useNavigate()
  const { data: profile, isPending, isError, error, refetch } = useSellerProfile()
  const needsProfile = isError && isNotFound(error)

  return (
    <Container className="max-w-4xl py-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your store</p>
      <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">
        {needsProfile ? 'Set up your store profile' : 'Store profile'}
      </h1>

      {needsProfile && (
        <p className="mt-4 max-w-2xl text-ink-muted">
          Buyers see your business details on your storefront and in their orders, and your account
          needs a profile before you can sell on Marto. Only the business name is required; you can
          add the rest now.
        </p>
      )}

      <div className="mt-10">
        {isPending ? (
          <div aria-hidden className="h-96 animate-pulse rounded-lg bg-sage" />
        ) : needsProfile ? (
          <SellerProfileForm onCreated={() => navigate('/seller', { replace: true })} />
        ) : isError ? (
          <ProfileLoadError error={error} onRetry={() => void refetch()} />
        ) : (
          <div className="space-y-8">
            <BusinessInfoSection profile={profile} />
            <LogoSection profile={profile} />
            <GallerySection />
          </div>
        )}
      </div>
    </Container>
  )
}
