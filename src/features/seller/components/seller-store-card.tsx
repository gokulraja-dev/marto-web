import { Link } from 'react-router-dom'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { isNotFound } from '@/lib/errors'
import { useSellerProfile } from '../api/use-seller-profile'

/** Store identity at the top of the seller sidebar: logo, name and a link to the public store. */
export function SellerStoreCard({ onNavigate }: { onNavigate?: () => void }) {
  const profile = useSellerProfile()

  if (profile.isPending) return <Skeleton className="h-[4.75rem] rounded-2xl" />

  if (profile.isError) {
    if (!isNotFound(profile.error)) return null
    return (
      <Link
        to="/seller/profile"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-2xl bg-lime-200 p-3 ring-1 ring-lime-600/50 transition hover:bg-lime"
      >
        <span className="grid size-10 place-items-center rounded-xl bg-forest text-lime">
          <Sparkles aria-hidden className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-forest">Set up your store</span>
          <span className="block text-xs text-forest/70">Create your business profile</span>
        </span>
      </Link>
    )
  }

  const p = profile.data
  return (
    <div className="rounded-2xl border border-line bg-mist/70 p-3">
      <div className="flex items-center gap-3">
        <Avatar name={p.business_name} src={p.logo_url} shape="square" size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-forest">{p.business_name}</p>
          <p className="flex items-center gap-1.5 text-xs text-ink-muted">
            <span
              aria-hidden
              className={
                p.is_active
                  ? 'size-1.5 rounded-full bg-success'
                  : 'size-1.5 rounded-full bg-ink-subtle'
              }
            />
            {p.is_active ? 'Store active' : 'Store inactive'}
          </p>
        </div>
      </div>
      <Link
        to={`/sellers/${p.slug}`}
        onClick={onNavigate}
        className="mt-3 flex h-8 items-center justify-center gap-1.5 rounded-lg bg-paper text-xs font-medium text-forest ring-1 ring-line transition hover:ring-forest/40"
      >
        View public store <ArrowUpRight aria-hidden className="size-3.5" />
      </Link>
    </div>
  )
}
