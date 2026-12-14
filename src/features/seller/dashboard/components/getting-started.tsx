import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { buttonStyles } from '@/components/ui/button-styles'
import { cn } from '@/lib/cn'

interface Props {
  /** Only passed once the respective list loaded successfully; never guessed. */
  hasCategories: boolean
  hasProducts: boolean
}

/** Onboarding checklist for a new store. Steps are checked from real data. */
export function GettingStarted({ hasCategories, hasProducts }: Props) {
  const steps = [
    {
      done: hasCategories,
      title: 'Create a category',
      body: 'Categories group what you sell. Every product belongs to one.',
      to: '/seller/categories',
      action: 'Go to categories',
    },
    {
      done: hasProducts,
      title: 'Add your first product',
      body: 'Set a price (or “price on request”), stock and photos.',
      to: '/seller/products/new',
      action: 'Add product',
    },
    {
      done: false,
      title: 'Receive orders',
      body: 'Orders from buyers will appear on this dashboard once your products are live.',
    },
  ]
  return (
    <section
      aria-labelledby="getting-started"
      className="rounded-2xl border border-forest/40 bg-white p-5 shadow-card sm:p-6"
    >
      <h2 id="getting-started" className="text-lg font-semibold text-forest">
        Get your store ready
      </h2>
      <ol className="mt-4 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span
              aria-hidden
              className={cn(
                'mt-0.5 grid size-6 shrink-0 place-items-center font-mono text-xs',
                s.done ? 'bg-forest text-lime' : 'border border-line bg-white text-ink-muted',
              )}
            >
              {s.done ? <Check className="size-3.5" /> : i + 1}
            </span>
            <div className="min-w-0">
              <p className="font-medium text-forest">
                {s.title}
                {s.done && <span className="sr-only"> (done)</span>}
              </p>
              <p className="mt-1 text-sm text-ink-muted">{s.body}</p>
              {s.to && !s.done && (
                <Link
                  to={s.to}
                  className={`${buttonStyles({ variant: 'accent', size: 'sm' })} mt-3`}
                >
                  {s.action}
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
