import { Container } from '@/components/ui/container'
import { Logo } from '@/components/ui/logo'

export function SiteFooter() {
  return (
    <footer className="mt-24 rounded-t-[2rem] bg-forest text-ivory">
      <Container className="flex flex-col gap-8 py-14 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-sm space-y-4">
          <Logo tone="light" />
          <p className="text-sm text-ivory/70">
            Discover products from sellers you can talk to. Payments and deals happen directly
            between you and the seller.
          </p>
        </div>
        <p className="font-mono text-xs text-ivory/60">© {new Date().getFullYear()} Marto</p>
      </Container>
    </footer>
  )
}
