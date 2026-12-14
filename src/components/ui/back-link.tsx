import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useBackLink } from '@/lib/use-back-link'

export function BackLink() {
  const { to, label } = useBackLink()
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-ink-muted transition-colors hover:text-forest"
    >
      <ArrowLeft aria-hidden className="size-4" />
      {label}
    </Link>
  )
}
