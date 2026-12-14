import {
  Boxes,
  Briefcase,
  Car,
  Cpu,
  Factory,
  HardHat,
  Shirt,
  Sofa,
  Sparkles,
  UtensilsCrossed,
  Wheat,
  type LucideIcon,
} from 'lucide-react'

// Presentation only: picks an icon from the domain's name for tiles without a photo.
const ICONS: [RegExp, LucideIcon][] = [
  [/agri|farm|crop/i, Wheat],
  [/auto|vehicle|car\b|motor/i, Car],
  [/beauty|care|cosmetic|skin/i, Sparkles],
  [/build|construct|hardware/i, HardHat],
  [/cloth|textile|apparel|fashion|garment/i, Shirt],
  [/electro|tech|computer/i, Cpu],
  [/food|grocery|grain|beverage/i, UtensilsCrossed],
  [/home|living|furnitur|kitchen/i, Sofa],
  [/industr|machin|manufact/i, Factory],
  [/office|station|business/i, Briefcase],
]

export function DomainIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? Boxes
  return <Icon className={className} strokeWidth={1.6} aria-hidden />
}
