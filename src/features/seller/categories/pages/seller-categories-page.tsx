import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/empty-state'
import { getErrorMessage, isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useSellerCategories, useSellerDomains } from '../api/use-categories'
import { CategoryCard } from '../components/category-card'
import { CategoryForm } from '../components/category-form'

type Mode = { kind: 'idle' } | { kind: 'create' } | { kind: 'edit'; id: number }
interface Notice {
  message: string
  kind: 'success' | 'error'
}

function focusLater(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus())
}

/** Seller-only (see router). Inline create/edit forms, no modal. */
export function SellerCategoriesPage() {
  useDocumentTitle('Categories')
  const categories = useSellerCategories()
  const domainsQuery = useSellerDomains()
  const [mode, setMode] = useState<Mode>({ kind: 'idle' })
  const [notice, setNotice] = useState<Notice>()

  const domains = useMemo(() => domainsQuery.data ?? [], [domainsQuery.data])
  const domainName = (id: number) => domains.find((d) => d.id === id)?.name
  const formOpen = mode.kind !== 'idle'
  const list = categories.data
  const noProfile = categories.isError && isNotFound(categories.error)

  function closeForm(returnFocusTo: string) {
    setMode({ kind: 'idle' })
    focusLater(returnFocusTo)
  }

  function openCreate() {
    setNotice(undefined)
    setMode({ kind: 'create' })
  }

  function createForm() {
    if (domainsQuery.isPending)
      return <div aria-hidden className="h-72 animate-pulse rounded-lg bg-sage" />
    if (domainsQuery.isError) {
      return (
        <EmptyState title="Couldn’t load domains" alert>
          {getErrorMessage(domainsQuery.error)}{' '}
          <button
            onClick={() => void domainsQuery.refetch()}
            className="font-medium text-forest underline"
          >
            Try again
          </button>
        </EmptyState>
      )
    }
    return (
      <CategoryForm
        domains={domains}
        onDone={(m) => {
          setNotice({ message: m, kind: 'success' })
          closeForm('create-category')
        }}
        onCancel={() => closeForm('create-category')}
      />
    )
  }

  return (
    <Container className="py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">Your store</p>
          <h1 className="mt-3 text-4xl font-semibold text-forest sm:text-5xl">Categories</h1>
          <p className="mt-4 max-w-2xl text-ink-muted">
            Domains are Marto’s broad departments and are set by Marto. Categories are your own
            groupings inside a domain, and each product you sell belongs to one.
          </p>
        </div>
        {list && list.length > 0 && (
          <Button id="create-category" variant="accent" disabled={formOpen} onClick={openCreate}>
            <Plus aria-hidden className="size-4" /> Create category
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

      {mode.kind === 'create' && <div className="mt-8">{createForm()}</div>}

      {categories.isPending ? (
        <div aria-hidden className="mt-10 grid gap-6 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-lg bg-sage" />
          ))}
        </div>
      ) : noProfile ? (
        <div className="mt-10">
          <EmptyState title="Set up your store profile first">
            You need a store profile before you can create categories.{' '}
            <Link to="/seller/profile" className="font-medium text-forest underline">
              Go to store profile
            </Link>
          </EmptyState>
        </div>
      ) : categories.isError ? (
        <div className="mt-10">
          <EmptyState title="Couldn’t load your categories" alert>
            {getErrorMessage(categories.error)}{' '}
            <button
              onClick={() => void categories.refetch()}
              className="font-medium text-forest underline"
            >
              Try again
            </button>
          </EmptyState>
        </div>
      ) : categories.data.length === 0 ? (
        mode.kind === 'idle' && (
          <div className="mt-10">
            <EmptyState title="No categories yet">
              Create a category to start organising what you sell.
              <div>
                <Button id="create-category" variant="accent" className="mt-4" onClick={openCreate}>
                  <Plus aria-hidden className="size-4" /> Create category
                </Button>
              </div>
            </EmptyState>
          </div>
        )
      ) : (
        <>
          <p className="mt-8 text-sm text-ink-muted">
            {categories.data.length} {categories.data.length === 1 ? 'category' : 'categories'}
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
            {categories.data.map((c) =>
              mode.kind === 'edit' && mode.id === c.id ? (
                <li key={c.id} className="min-w-0 md:col-span-2">
                  <CategoryForm
                    category={c}
                    domains={domains}
                    domainName={domainName(c.domain_id)}
                    onDone={(m) => {
                      setNotice({ message: m, kind: 'success' })
                      closeForm(`edit-category-${c.id}`)
                    }}
                    onCancel={() => closeForm(`edit-category-${c.id}`)}
                    onUnchanged={() => {
                      setNotice({ message: 'No changes to save.', kind: 'success' })
                      closeForm(`edit-category-${c.id}`)
                    }}
                    onStale={(m) => {
                      setNotice({ message: m, kind: 'error' })
                      setMode({ kind: 'idle' })
                    }}
                  />
                </li>
              ) : (
                <CategoryCard
                  key={c.id}
                  category={c}
                  domainName={domainName(c.domain_id)}
                  editDisabled={formOpen}
                  onEdit={() => {
                    setNotice(undefined)
                    setMode({ kind: 'edit', id: c.id })
                  }}
                  notify={(message, kind) => setNotice({ message, kind })}
                />
              ),
            )}
          </ul>
        </>
      )}
    </Container>
  )
}
