import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Download,
  Heart,
  Loader2,
  Package,
  Pencil,
  Plus,
  ReceiptText,
  Settings,
  Share2,
  Store,
  Tags,
  Trash2,
} from 'lucide-react'
import { PatternArt } from '@/components/illustrations/pattern-art'
import { SpotIllustration, type SpotName } from '@/components/illustrations/spot-illustration'
import { ActiveBadge } from '@/components/ui/active-badge'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Dialog } from '@/components/ui/dialog'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { IconButton } from '@/components/ui/icon-button'
import { ImageDropzone } from '@/components/ui/image-dropzone'
import { Logo } from '@/components/ui/logo'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { PageHeader } from '@/components/ui/page-header'
import { Pagination } from '@/components/ui/pagination'
import { SearchField } from '@/components/ui/search-field'
import { SelectField } from '@/components/ui/select-field'
import { Skeleton } from '@/components/ui/skeleton'
import { StatCard } from '@/components/ui/stat-card'
import { TabPanel } from '@/components/ui/tab-panel'
import { Tabs } from '@/components/ui/tabs'
import { TextField } from '@/components/ui/text-field'
import { TextareaField } from '@/components/ui/textarea-field'
import { Tooltip } from '@/components/ui/tooltip'
import { OrderStatusBadge } from '@/features/orders'
import { IMAGE_ACCEPT } from '@/lib/image-upload'
import { toast } from '@/stores/toast-store'

// Development-only gallery of the Marto design system (route `/_design`, excluded from builds).
// Demo values below are labels for the components, not marketplace data.

const nav = [
  ['tokens', 'Tokens'],
  ['type', 'Typography'],
  ['buttons', 'Buttons'],
  ['badges', 'Badges'],
  ['forms', 'Forms'],
  ['surfaces', 'Surfaces'],
  ['navigation', 'Navigation'],
  ['overlays', 'Overlays'],
  ['feedback', 'Feedback'],
  ['media', 'Media'],
  ['portals', 'Portals'],
] as const

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string
  title: string
  intro?: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className="scroll-mt-24 border-t border-line py-14 first:border-t-0"
    >
      <p className="eyebrow">{id}</p>
      <h2 id={`${id}-h`} className="mt-2 text-title font-semibold text-forest">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-2xl text-sm text-ink-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  )
}

function Swatch({
  name,
  cls,
  text = 'text-charcoal',
  note,
}: {
  name: string
  cls: string
  text?: string
  note?: string
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper">
      <div className={`flex h-20 items-end p-3 ${cls} ${text}`}>
        <span className="font-mono text-[11px]">{name}</span>
      </div>
      {note && <p className="px-3 py-2 text-xs text-ink-muted">{note}</p>}
    </div>
  )
}

export function DesignSystemPage() {
  const [tab, setTab] = useState<'overview' | 'activity' | 'settings'>('overview')
  const [dialog, setDialog] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [pending, setPending] = useState(false)
  const [sheet, setSheet] = useState<'left' | 'right' | null>(null)
  const [search, setSearch] = useState('basmati')

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-6 px-6">
          <Logo />
          <span className="font-mono text-xs text-ink-muted">Design system</span>
          <nav
            aria-label="Sections"
            className="scrollbar-none ml-auto hidden gap-1 overflow-x-auto lg:flex"
          >
            {nav.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="rounded-full px-3 py-1.5 text-sm text-ink-muted hover:bg-sage hover:text-forest"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-6 pb-24">
        <div className="relative mt-8 overflow-hidden rounded-[2rem] bg-forest px-8 py-14 text-ivory sm:px-14 sm:py-20">
          <div aria-hidden className="absolute -top-20 -right-20 size-[28rem] opacity-60">
            <PatternArt seed="marto-2" scheme={0} className="rounded-full" />
          </div>
          <p className="relative font-mono text-eyebrow tracking-[0.2em] text-lime uppercase">
            Marto 2.0
          </p>
          <h1 className="relative mt-4 max-w-3xl text-hero font-semibold">
            One brand, three portals.
          </h1>
          <p className="relative mt-6 max-w-xl text-lg text-ivory/75">
            Shared tokens and components. Buyers get an editorial storefront, sellers a productive
            studio, admins a control centre.
          </p>
        </div>

        <Section
          id="tokens"
          title="Colour tokens"
          intro="Brand colours anchor every portal; semantic colours carry status. Lime is an accent, never text on light backgrounds."
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Swatch name="forest" cls="bg-forest" text="text-ivory" note="Primary" />
            <Swatch name="forest-950" cls="bg-forest-950" text="text-ivory" note="Admin chrome" />
            <Swatch name="lime" cls="bg-lime" note="Accent" />
            <Swatch name="ivory / canvas" cls="bg-ivory" note="Buyer canvas" />
            <Swatch name="mist" cls="bg-mist" note="Workspace canvas" />
            <Swatch name="sage" cls="bg-sage" note="Secondary surface" />
            <Swatch name="charcoal" cls="bg-charcoal" text="text-ivory" note="Body text" />
            <Swatch name="ink-muted" cls="bg-ink-muted" text="text-ivory" note="Secondary text" />
            <Swatch
              name="success"
              cls="bg-success-soft"
              text="text-success"
              note="Completed, healthy"
            />
            <Swatch name="warning" cls="bg-warning-soft" text="text-warning" note="Needs action" />
            <Swatch
              name="danger"
              cls="bg-danger-soft"
              text="text-danger"
              note="Errors, destructive"
            />
            <Swatch name="info" cls="bg-info-soft" text="text-info" note="In progress" />
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-4">
            {['shadow-card', 'shadow-lift', 'shadow-pop', 'shadow-overlay'].map((s) => (
              <div
                key={s}
                className={`grid h-24 place-items-center rounded-2xl bg-paper font-mono text-xs text-ink-muted ${s}`}
              >
                {s}
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="type"
          title="Typography"
          intro="Geist for everything; Geist Mono for labels, IDs and numbers. Display sizes are fluid."
        >
          <div className="space-y-6">
            <p className="text-hero font-semibold text-forest">Hero 100</p>
            <p className="text-display font-semibold text-forest">
              Display — fresh from the source
            </p>
            <p className="text-headline font-semibold text-forest">Headline — Latest arrivals</p>
            <p className="text-title font-semibold text-forest">Title — Order summary</p>
            <p className="max-w-2xl text-base leading-relaxed text-charcoal">
              Body — Every product on Marto comes from an independent seller. Place an order
              request, then agree payment and delivery directly with them.
            </p>
            <p className="text-sm text-ink-muted">Small — secondary information and hints.</p>
            <p className="eyebrow">Eyebrow · mono label</p>
            <p className="font-mono text-sm text-forest">ORD-2026-000184 · ₹1,240.00</p>
          </div>
        </Section>

        <Section id="buttons" title="Buttons">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">
                <Trash2 aria-hidden className="size-4" /> Delete
              </Button>
              <Button disabled>Disabled</Button>
              <Button disabled>
                <Loader2 aria-hidden className="size-4 animate-spin" /> Saving
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="xs">Extra small</Button>
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">
                Large <ArrowRight aria-hidden className="size-4" />
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-forest p-5">
              <Button variant="accent">Accent on forest</Button>
              <Button variant="inverse">Inverse</Button>
              <IconButton label="Favourite" variant="inverse">
                <Heart aria-hidden className="size-5" />
              </IconButton>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <IconButton label="Edit" variant="outline">
                <Pencil aria-hidden className="size-4" />
              </IconButton>
              <IconButton label="Share" variant="secondary">
                <Share2 aria-hidden className="size-4" />
              </IconButton>
              <IconButton label="Download">
                <Download aria-hidden className="size-4" />
              </IconButton>
              <IconButton label="Add" variant="primary" size="sm">
                <Plus aria-hidden className="size-4" />
              </IconButton>
            </div>
          </div>
        </Section>

        <Section
          id="badges"
          title="Badges"
          intro="Order statuses map to semantic tones; the label always spells the status."
        >
          <div className="flex flex-wrap gap-2">
            {(
              [
                'REQUESTED',
                'ACCEPTED',
                'DISPATCHED',
                'DELIVERED',
                'COMPLETED',
                'REJECTED',
                'CANCELLED',
              ] as const
            ).map((s) => (
              <OrderStatusBadge key={s} status={s} />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <ActiveBadge active />
            <ActiveBadge active={false} />
            <Badge tone="lime">New</Badge>
            <Badge tone="outline">Price on request</Badge>
            <Badge tone="info" size="sm">
              3 unread
            </Badge>
          </div>
        </Section>

        <Section id="forms" title="Form controls">
          <div className="grid gap-6 rounded-3xl border border-line bg-paper p-6 shadow-card md:grid-cols-2 lg:p-8">
            <TextField
              label="Business name"
              placeholder="Green Valley Farms"
              hint="Shown on your public store."
            />
            <TextField
              label="Email"
              type="email"
              defaultValue="not-an-email"
              error="Enter a valid email address."
            />
            <TextField
              label="Password"
              type="password"
              defaultValue="secret-value"
              aside="8+ characters"
            />
            <SelectField label="Domain" defaultValue="">
              <option value="" disabled>
                Choose a domain
              </option>
              <option>Food &amp; grocery</option>
              <option>Home &amp; living</option>
            </SelectField>
            <TextareaField
              label="Description"
              aside="Optional"
              placeholder="Tell buyers what makes your products special."
              className="md:col-span-2"
            />
            <form role="search" onSubmit={(e) => e.preventDefault()} className="md:col-span-2">
              <SearchField
                id="ds-search"
                label="Search products"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClear={() => setSearch('')}
                size="lg"
                placeholder="Search products"
              />
            </form>
          </div>
        </Section>

        <Section
          id="surfaces"
          title="Cards and surfaces"
          intro="surface · surface-interactive · surface-muted · surface-forest, plus stat cards for real metrics only."
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="surface p-6">
              <p className="font-medium text-forest">surface</p>
              <p className="mt-1 text-sm text-ink-muted">
                Default card: hairline border, whisper shadow.
              </p>
            </div>
            <a href="#surfaces" className="surface-interactive block p-6">
              <p className="font-medium text-forest">surface-interactive</p>
              <p className="mt-1 text-sm text-ink-muted">Lifts on hover. For whole-card links.</p>
            </a>
            <div className="surface-muted p-6">
              <p className="font-medium text-forest">surface-muted</p>
              <p className="mt-1 text-sm text-ink-muted">Nested panels and summaries.</p>
            </div>
            <div className="surface-forest p-6">
              <p className="font-medium">surface-forest</p>
              <p className="mt-1 text-sm text-ivory/70">Highlight and hero blocks.</p>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Pending orders"
              value={4}
              icon={ReceiptText}
              tone="forest"
              hint="Waiting for your response"
            />
            <StatCard label="Products" value={28} icon={Package} hint="24 active" to="#surfaces" />
            <StatCard label="Categories" value={6} icon={Tags} />
            <StatCard label="Loading" value={undefined} icon={Store} />
          </div>
        </Section>

        <Section id="navigation" title="Navigation">
          <div className="space-y-8">
            <PageHeader
              before={
                <Breadcrumbs
                  items={[
                    { label: 'Studio', to: '#navigation' },
                    { label: 'Products', to: '#navigation' },
                    { label: 'Edit product' },
                  ]}
                />
              }
              eyebrow="Catalogue"
              title="Page header"
              description="Every page has one h1 with an optional eyebrow, description and actions."
              actions={
                <>
                  <Button variant="outline">Preview</Button>
                  <Button>
                    <Plus aria-hidden className="size-4" /> New product
                  </Button>
                </>
              }
            />
            <div className="space-y-4">
              <Tabs
                id="ds-tabs"
                label="Example tabs"
                value={tab}
                onChange={setTab}
                items={[
                  { value: 'overview', label: 'Overview' },
                  { value: 'activity', label: 'Activity', count: 12 },
                  { value: 'settings', label: 'Settings' },
                ]}
              />
              <TabPanel tabsId="ds-tabs" value={tab} className="surface p-5 text-sm text-ink-muted">
                Panel for “{tab}”. Arrow keys, Home and End move between tabs.
              </TabPanel>
              <Tabs
                id="ds-tabs-u"
                label="Underline tabs"
                variant="underline"
                value={tab}
                onChange={setTab}
                items={[
                  { value: 'overview', label: 'All orders', count: 8 },
                  { value: 'activity', label: 'Requested', count: 2 },
                  { value: 'settings', label: 'Delivered', count: 1 },
                ]}
              />
            </div>
            <Pagination page={5} totalPages={12} hrefFor={(p) => `/_design?page=${p}#navigation`} />
            <DropdownMenu
              align="start"
              trigger={(props) => (
                <Button {...props} variant="outline">
                  <Settings aria-hidden className="size-4" /> Dropdown menu
                </Button>
              )}
            >
              {(close) => (
                <>
                  <MenuItem icon={Pencil} onSelect={close}>
                    Edit
                  </MenuItem>
                  <MenuItem icon={Share2} onSelect={close}>
                    Share
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem icon={Trash2} tone="danger" onSelect={close}>
                    Delete
                  </MenuItem>
                </>
              )}
            </DropdownMenu>
          </div>
        </Section>

        <Section
          id="overlays"
          title="Dialogs, sheets, tooltips"
          intro="Native <dialog>: focus is trapped and returned, Escape and backdrop click close, motion respects reduced-motion."
        >
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setDialog(true)}>
              Open dialog
            </Button>
            <Button variant="danger" onClick={() => setConfirm(true)}>
              Confirm dialog
            </Button>
            <Button variant="outline" onClick={() => setSheet('left')}>
              Left sheet
            </Button>
            <Button variant="outline" onClick={() => setSheet('right')}>
              Right sheet
            </Button>
            <Tooltip content="Tooltips add supplementary detail">
              {(t) => (
                <IconButton {...t} label="Notifications" variant="outline">
                  <Bell aria-hidden className="size-4" />
                </IconButton>
              )}
            </Tooltip>
          </div>
          <Dialog
            open={dialog}
            onClose={() => setDialog(false)}
            title="Edit delivery note"
            description="Dialogs hold short, focused tasks."
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setDialog(false)}>Save note</Button>
              </>
            }
          >
            <TextareaField label="Note" data-autofocus placeholder="Leave at the gate" />
          </Dialog>
          <ConfirmDialog
            open={confirm}
            onClose={() => setConfirm(false)}
            pending={pending}
            onConfirm={() => {
              setPending(true)
              window.setTimeout(() => {
                setPending(false)
                setConfirm(false)
                toast({ title: 'Demo action confirmed', tone: 'success' })
              }, 900)
            }}
            title="Delete this product?"
            description="It will be removed from your store. Existing orders keep their own copy."
            confirmLabel="Delete product"
          />
          <Dialog
            open={sheet !== null}
            onClose={() => setSheet(null)}
            title="Sheet"
            placement={sheet ?? 'left'}
            description="Used for phone navigation and side panels."
          >
            <div className="space-y-2 px-6 pb-6">
              {['Dashboard', 'Products', 'Orders'].map((l) => (
                <div
                  key={l}
                  className="rounded-xl bg-mist px-4 py-3 text-sm font-medium text-forest"
                >
                  {l}
                </div>
              ))}
            </div>
          </Dialog>
        </Section>

        <Section id="feedback" title="Feedback" intro="Toasts, skeletons, empty and error states.">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() =>
                toast({ title: 'Product saved', description: 'Changes are live on your store.' })
              }
            >
              Success toast
            </Button>
            <Button
              variant="outline"
              onClick={() => toast({ title: 'Order dispatched', tone: 'info' })}
            >
              Info toast
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                toast({
                  title: 'Couldn’t upload image',
                  description: 'That image is larger than 15 MB.',
                  tone: 'danger',
                })
              }
            >
              Error toast
            </Button>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="surface space-y-3 p-5">
              <Skeleton className="aspect-[4/3] rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
            <EmptyState
              size="compact"
              illustration="orders"
              title="No orders yet"
              action={<Button size="sm">Browse products</Button>}
            >
              Orders you place appear here.
            </EmptyState>
            <ErrorState size="compact" onRetry={() => toast({ title: 'Retrying', tone: 'info' })} />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-12">
            {(
              [
                'orders',
                'bell',
                'chat',
                'cart',
                'search',
                'box',
                'store',
                'image',
                'map',
                'tags',
                'error',
                'lock',
              ] as SpotName[]
            ).map((n) => (
              <div
                key={n}
                className="grid place-items-center rounded-2xl bg-paper p-2 ring-1 ring-line"
              >
                <SpotIllustration name={n} className="size-20" />
                <span className="font-mono text-[10px] text-ink-muted">{n}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="media"
          title="Media and identity"
          intro="Uploaded photos lead. Where none exist, original pattern art and initials fill in."
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {['food-grocery', 'home-living', 'industrial', 'textiles', 'beauty'].map((s) => (
              <div key={s} className="overflow-hidden rounded-2xl">
                <div className="aspect-[4/5]">
                  <PatternArt seed={s} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Avatar name="Green Valley Farms" size="xl" shape="square" />
            <Avatar name="Asha Rao" size="lg" />
            <Avatar name="Marto Admin" size="md" tone="lime" />
            <Avatar name="Seller" size="sm" tone="sage" />
          </div>
          <ImageDropzone
            className="mt-6 max-w-xl"
            accept={IMAGE_ACCEPT}
            multiple
            onFiles={(f) =>
              toast({
                title: `${f.length} file(s) chosen`,
                description: 'Demo only: nothing was uploaded.',
                tone: 'info',
              })
            }
            hint="JPEG, PNG or WebP · up to 15 MB each"
          />
        </Section>

        <Section
          id="portals"
          title="Portal shells"
          intro="Same tokens, different compositions. Sign in with the matching role to see each shell."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                to: '/',
                title: 'Buyer',
                text: 'Editorial header, domain mega-menu, search, phone tab bar.',
                cls: 'bg-canvas',
              },
              {
                to: '/seller',
                title: 'Seller studio',
                text: 'Light sidebar workspace with store identity and toolbar.',
                cls: 'bg-mist',
              },
              {
                to: '/admin',
                title: 'Admin control centre',
                text: 'Dark command sidebar, live database status, breadcrumbs.',
                cls: 'bg-forest-950 text-ivory',
              },
            ].map((p) => (
              <Link key={p.to} to={p.to} className={`surface-interactive block p-6 ${p.cls}`}>
                <p className="text-lg font-semibold">{p.title}</p>
                <p className="mt-2 text-sm opacity-70">{p.text}</p>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium">
                  Open <ArrowRight aria-hidden className="size-4" />
                </span>
              </Link>
            ))}
          </div>
        </Section>
      </main>
    </div>
  )
}
