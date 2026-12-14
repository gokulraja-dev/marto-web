import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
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

function Skeleton() {
  return (
    <div aria-hidden className="mt-10 grid gap-6 md:grid-cols-2">
      {[0, 1].map((i) => (
        <div key={i} className="h-56 animate-pulse rounded-lg bg-sage" />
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
  const { data: addresses, isPending, isError, error, refetch } = useAddresses()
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
    <Container className="py-12 sm:py-16">
      <Link
        to="/account"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-forest"
      >
        <ArrowLeft aria-hidden className="size-4" /> Account
      </Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your account</p>
          <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">Saved addresses</h1>
        </div>
        {addresses && addresses.length > 0 && (
          <Button id="add-address" variant="accent" disabled={formOpen} onClick={openCreate}>
            <Plus aria-hidden className="size-4" /> Add address
          </Button>
        )}
      </div>

      <div role="status" aria-live="polite" className="mt-6 empty:hidden">
        {notice?.kind === 'success' && (
          <p className="surface-muted px-4 py-3 text-sm text-forest">{notice.message}</p>
        )}
      </div>
      {notice?.kind === 'error' && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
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
        <Skeleton />
      ) : isError ? (
        <div className="mt-10">
          <EmptyState title="Couldn’t load your addresses" alert>
            {getErrorMessage(error)}{' '}
            <button onClick={() => refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          </EmptyState>
        </div>
      ) : addresses.length === 0 ? (
        mode.kind === 'idle' && (
          <div className="mt-10">
            <EmptyState title="No saved addresses yet">
              <Button id="add-address" variant="accent" className="mt-4" onClick={openCreate}>
                <Plus aria-hidden className="size-4" /> Add address
              </Button>
            </EmptyState>
          </div>
        )
      ) : (
        <>
          {!hasDefault && (
            <p className="mt-8 text-sm text-ink-muted">No default address. Choose one.</p>
          )}
          <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {addresses.map((a) =>
              mode.kind === 'edit' && mode.id === a.id ? (
                <li key={a.id} className="min-w-0 md:col-span-2">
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
          </ul>
        </>
      )}
    </Container>
  )
}
