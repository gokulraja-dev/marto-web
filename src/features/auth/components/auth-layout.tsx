import type { ReactNode } from 'react'
import { Container } from '@/components/ui/container'

const steps = [
  ['01', 'Browse products from sellers across every domain.'],
  ['02', 'Talk to the seller directly about what you need.'],
  ['03', 'Agree terms and pay between the two of you.'],
]

interface Props {
  eyebrow: string
  title: string
  intro: string
  children: ReactNode
}

/** Two-panel editorial frame shared by sign in and registration. */
export function AuthLayout({ eyebrow, title, intro, children }: Props) {
  return (
    <Container className="py-10 sm:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-line shadow-card lg:grid-cols-12">
        <aside className="hidden flex-col justify-between bg-forest p-10 text-ivory lg:col-span-5 lg:flex">
          <p className="font-mono text-xs uppercase tracking-widest text-lime">Marto</p>
          <div>
            <p className="text-4xl font-semibold leading-tight tracking-tight">
              Meet the people behind what you buy.
            </p>
            <ol className="mt-10 space-y-5 border-t border-ivory/15 pt-8">
              {steps.map(([n, text]) => (
                <li key={n} className="flex gap-4 text-ivory/80">
                  <span className="font-mono text-sm text-lime">{n}</span>
                  {text}
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <div className="bg-white p-6 sm:p-10 lg:col-span-7 lg:p-16">
          <div className="mx-auto max-w-md">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">{eyebrow}</p>
            <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">{title}</h1>
            <p className="mt-4 text-ink-muted">{intro}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </Container>
  )
}
