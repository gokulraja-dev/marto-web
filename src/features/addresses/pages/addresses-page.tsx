import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Info, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAddresses } from '../api/use-addresses'
import { AddressCard } from '../components/address-card'
import { AddressForm } from '../components/address-form'

type Mode = { kind: 'idle' } | { kind: 'create' } | { kind: 'edit'; id: number }
interface Notice {
  message: string
  kind: 'success' | 'error'
}

function AddressesSkeleton() {
  return (
    <div aria-hidden className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-64 rounded-3xl" />
      ))}
    </div>
  )
}

function focusLater(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus())
}

/** Buyer-only (see router). Inline add/edit form, no modal. */
export function AddressesPage() {
  useDocumentTitle('Saved addresses')
  const { data: addresses, isPending, isError, error, refetch, isFetching } = useAddresses()
  const [mode, setMode] = useState<Mode>({ kind: 'idle' })
  const [notice, setNotice] = useState<Notice>()

  const formOpen = mode.kind !== 'idle'
  const hasDefault = addresses?.some((a) => a.is_default) ?? false

  function notify(message: string, kind: Notice['kind']) {
    setNotice({ message, kind })
  }

  function closeForm(returnFocusTo: string) {
    setMode({ kind: 'idle' })
    focusLater(returnFocusTo)
  }

  function openCreate() {
    setNotice(undefined)
    setMode({ kind: 'create' })
  }

  return (
    <Container className="py-10 sm:py-14">
      <Link
        to="/account"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Account
      </Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="mt-2 text-display font-semibold text-forest">Saved addresses</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {addresses && addresses.length > 0
              ? `${addresses.length} ${addresses.length === 1 ? 'address' : 'addresses'} · choose one at checkout`
              : 'Where sellers deliver your orders.'}
          </p>
        </div>
        {addresses && addresses.length > 0 && (
          <Button id="add-address" disabled={formOpen} onClick={openCreate}>
            <Plus aria-hidden className="size-4" /> Add address
          </Button>
        )}
      </div>

      <div role="status" aria-live="polite" className="mt-6 empty:hidden">
        {notice?.kind === 'success' && (
          <p className="flex items-center gap-2 rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success">
            <CheckCircle2 aria-hidden className="size-4 shrink-0" /> {notice.message}
          </p>
        )}
      </div>
      {notice?.kind === 'error' && (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger ring-1 ring-danger/20"
        >
          {notice.message}
        </p>
      )}

      {mode.kind === 'create' && (
        <div className="mt-8">
          <AddressForm
            onDone={(m) => {
              notify(m, 'success')
              closeForm('add-address')
            }}
            onCancel={() => closeForm('add-address')}
            onStale={(m) => notify(m, 'error')}
          />
        </div>
      )}

      {isPending ? (
        <AddressesSkeleton />
      ) : isError ? (
        <ErrorState
          className="mt-10"
          title="Couldn’t load your addresses"
          onRetry={() => refetch()}
          retrying={isFetching}
        >
          {getErrorMessage(error)}
        </ErrorState>
      ) : addresses.length === 0 ? (
        mode.kind === 'idle' && (
          <EmptyState
            className="mt-10"
            illustration="map"
            title="No saved addresses yet"
            action={
              <Button id="add-address" onClick={openCreate}>
                <Plus aria-hidden className="size-4" /> Add your first address
              </Button>
            }
          >
            Save a delivery address once and pick it at checkout. You can keep home, office and
            other addresses.
          </EmptyState>
        )
      ) : (
        <>
          {!hasDefault && (
            <p className="mt-8 flex items-center gap-2 rounded-2xl bg-info-soft px-4 py-3 text-sm text-info">
              <Info aria-hidden className="size-4 shrink-0" />
              No default address. Choose one with “Make default” so checkout can preselect it.
            </p>
          )}
          <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {addresses.map((a) =>
              mode.kind === 'edit' && mode.id === a.id ? (
                <li key={a.id} className="min-w-0 md:col-span-2 xl:col-span-3">
                  <AddressForm
                    address={a}
                    onDone={(m) => {
                      notify(m, 'success')
                      closeForm(`edit-address-${a.id}`)
                    }}
                    onCancel={() => closeForm(`edit-address-${a.id}`)}
                    onStale={(m) => {
                      notify(m, 'error')
                      setMode({ kind: 'idle' })
                    }}
                  />
                </li>
              ) : (
                <AddressCard
                  key={a.id}
                  address={a}
                  editDisabled={formOpen}
                  onEdit={() => {
                    setNotice(undefined)
                    setMode({ kind: 'edit', id: a.id })
                  }}
                  notify={notify}
                />
              ),
            )}
            {!formOpen && (
              <li className="min-w-0">
                <button
                  type="button"
                  onClick={openCreate}
                  className="grid h-full min-h-56 w-full place-items-center rounded-3xl border-2 border-dashed border-line-strong p-6 text-center text-forest transition hover:border-forest hover:bg-paper"
                >
                  <span>
                    <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-lime text-forest">
                      <Plus aria-hidden className="size-5" />
                    </span>
                    <span className="mt-3 block font-semibold">Add another address</span>
                    <span className="mt-1 block text-sm text-ink-muted">
                      Home, office or somewhere else
                    </span>
                  </span>
                </button>
              </li>
            )}
          </ul>
        </>
      )}
    </Container>
  )
}
