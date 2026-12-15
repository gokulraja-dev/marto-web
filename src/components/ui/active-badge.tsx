import { Badge } from './badge'

/** Active/inactive state for products, categories and domains. */
export function ActiveBadge({ active, className }: { active: boolean; className?: string }) {
  return (
    <Badge tone={active ? 'success' : 'neutral'} dot className={className}>
      {active ? 'Active' : 'Inactive'}
    </Badge>
  )
}
