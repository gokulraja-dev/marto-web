import { formatDate } from '@/lib/date'
import type { SellerProfile } from '../types'

function Row({ label, value, mono }: { label: string; value: string | null; mono?: boolean }) {
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd
        className={`min-w-0 break-words text-forest sm:col-span-2 ${mono ? 'font-mono text-sm' : ''}`}
      >
        {value || <span className="text-ink-muted">Not provided</span>}
      </dd>
    </div>
  )
}

/** Read-only business information. */
export function SellerProfileDetails({ profile }: { profile: SellerProfile }) {
  const location = [profile.city, profile.state, profile.country].filter(Boolean).join(', ')
  return (
    <dl className="divide-y divide-line">
      <Row label="Business name" value={profile.business_name} />
      <Row label="Store address (slug)" value={profile.slug} mono />
      <Row label="Store status" value={profile.is_active ? 'Active' : 'Inactive'} />
      <Row label="Description" value={profile.description} />
      <Row label="Phone" value={profile.phone} />
      <Row label="Email" value={profile.email} />
      <Row label="Address" value={profile.address} />
      <Row label="City, state, country" value={location} />
      <Row label="Postal code" value={profile.postal_code} />
      <Row label="Created" value={formatDate(profile.created_at)} />
    </dl>
  )
}
