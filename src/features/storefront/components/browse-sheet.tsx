import { Link } from 'react-router-dom'
import { ArrowRight, Home, LayoutGrid, Store } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { Photo } from '@/components/ui/photo'
import { Skeleton } from '@/components/ui/skeleton'
import { useDomains } from '../api/discovery'

const sections = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/#products', label: 'Latest products', icon: LayoutGrid },
  { to: '/#sellers', label: 'Sellers', icon: Store },
]

/** Phone "Browse" sheet: marketplace sections plus every domain. */
export function BrowseSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const domains = useDomains()
  return (
    <Dialog open={open} onClose={onClose} title="Browse Marto" placement="left">
      <nav aria-label="Browse" className="space-y-6 px-4 pb-8">
        <ul className="grid gap-1">
          {sections.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-forest hover:bg-sage/60"
              >
                <Icon aria-hidden className="size-5 text-ink-muted" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div>
          <p className="eyebrow px-3">Domains</p>
          {domains.isPending ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="aspect-[4/3] rounded-2xl" />
              ))}
            </div>
          ) : domains.isError ? (
            <p className="mt-3 px-3 text-sm text-ink-muted">
              Domains couldn’t be loaded right now.
            </p>
          ) : (
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {domains.data.map((d) => (
                <li key={d.id}>
                  <Link
                    to={`/?domain=${d.id}#products`}
                    onClick={onClose}
                    className="group relative block overflow-hidden rounded-2xl"
                  >
                    <Photo
                      src={d.primary_image}
                      alt=""
                      radius="rounded-2xl"
                      className="aspect-[4/3]"
                      fallback={<PatternArt seed={d.slug} />}
                    />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-1 bg-gradient-to-t from-forest-950/85 to-transparent p-2.5 pt-8 text-sm font-medium text-ivory">
                      <span className="line-clamp-2">{d.name}</span>
                      <ArrowRight aria-hidden className="size-4 shrink-0 opacity-80" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </nav>
    </Dialog>
  )
}
