import { Handshake, MessagesSquare, Store, type LucideIcon } from 'lucide-react'
import { Container } from '@/components/ui/container'

// Statements about how Marto works (no metrics, nothing invented).
const points: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Store,
    title: 'Independent sellers',
    text: 'Every listing comes from a seller’s own store.',
  },
  {
    icon: MessagesSquare,
    title: 'A conversation per order',
    text: 'Message the seller about any order you place.',
  },
  {
    icon: Handshake,
    title: 'You agree the terms',
    text: 'Payment and delivery are settled with the seller.',
  },
]

export function ValueStrip() {
  return (
    <Container>
      <ul className="grid gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:grid-cols-3">
        {points.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-4 bg-paper p-5 sm:p-6">
            <span
              aria-hidden
              className="grid size-11 shrink-0 place-items-center rounded-2xl bg-lime-200 text-forest"
            >
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block font-medium text-forest">{title}</span>
              <span className="mt-0.5 block text-sm text-ink-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </Container>
  )
}
