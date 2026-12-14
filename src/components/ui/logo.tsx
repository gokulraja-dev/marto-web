import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const light = tone === 'light'
  return (
    <Link
      to="/"
      aria-label="Marto home"
      className={cn(
        'flex items-center gap-2.5 rounded-lg',
        light ? 'text-ivory focus-visible:outline-lime' : 'text-forest',
      )}
    >
      <span
        className={cn(
          'grid size-9 place-items-center rounded-[10px] font-semibold shadow-sm',
          light ? 'bg-lime text-forest' : 'bg-forest text-lime',
        )}
      >
        M
      </span>
      <span className="text-xl font-semibold tracking-tight">marto</span>
    </Link>
  )
}
