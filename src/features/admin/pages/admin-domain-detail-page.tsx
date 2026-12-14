import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
import { formatDateTime } from '@/lib/date'
import { getErrorMessage, isNotFound } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useAdminDomain, useUpdateDomain } from '../api/use-admin'
import { DomainForm } from '../components/domain-form'
import { DomainImagesSection } from '../components/domain-images-section'
import { DomainStatusAction } from '../components/domain-status-action'
import { DomainStatusBadge } from '../components/domain-status-badge'
import { DomainThumb } from '../components/domain-thumb'
import { Notice, type NoticeState } from '../components/notice'
import { toUpdatePayload } from '../schemas'

export function AdminDomainDetailPage() {
  const id = Number(useParams().domainId)
  const { data: domain, isPending, isError, error, refetch } = useAdminDomain(id)
  const update = useUpdateDomain()
  const [notice, setNotice] = useState<NoticeState>()
  useDocumentTitle(domain?.name ?? 'Domain')

  const back = (
    <Link
      to="/admin/domains"
      className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-forest"
    >
      <ArrowLeft aria-hidden className="size-4" /> All domains
    </Link>
  )

  if (isPending) {
    return (
      <div aria-hidden className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl bg-sage" />
        <div className="h-72 animate-pulse rounded-2xl bg-sage" />
      </div>
    )
  }
  if (isError) {
    return (
      <div className="space-y-5">
        {back}
        <EmptyState
          title={
            isNotFound(error) || !Number.isInteger(id)
              ? 'Domain not found'
              : 'Couldn’t load this domain'
          }
          alert={!isNotFound(error)}
        >
          {isNotFound(error)
            ? 'It may have been removed, or the link is wrong.'
            : getErrorMessage(error)}{' '}
          {!isNotFound(error) && (
            <button onClick={() => void refetch()} className="font-medium text-forest underline">
              Try again
            </button>
          )}
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {back}
      <Notice notice={notice} />
      <section className="surface flex flex-wrap items-center gap-5 p-5 sm:p-7">
        <DomainThumb domain={domain} className="size-20" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="truncate text-2xl font-semibold tracking-tight text-forest">
              {domain.name}
            </h2>
            <DomainStatusBadge active={domain.is_active} />
          </div>
          <p className="mt-1 font-mono text-xs text-ink-muted">/{domain.slug}</p>
          <p className="mt-2 text-xs text-ink-muted">
            Created {formatDateTime(domain.created_at)} · Updated{' '}
            {formatDateTime(domain.updated_at)}
          </p>
        </div>
        <DomainStatusAction
          domain={domain}
          size="md"
          explain
          notify={(message, kind) => setNotice({ message, kind })}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="surface p-5 sm:p-7 xl:col-span-2">
          <h3 className="mb-5 text-lg font-semibold text-forest">Details</h3>
          <DomainForm
            // Re-mount with the saved values after each successful save.
            key={domain.updated_at}
            domain={domain}
            submitLabel="Save changes"
            pending={update.isPending}
            onSubmit={async (v) => {
              const payload = toUpdatePayload(v, domain)
              if (Object.keys(payload).length === 0) return
              await update.mutateAsync({ id: domain.id, payload })
              setNotice({ message: 'Changes saved.', kind: 'success' })
            }}
          />
        </section>
        <div className="min-w-0 xl:col-span-3">
          <DomainImagesSection domainId={domain.id} domainName={domain.name} />
        </div>
      </div>
    </div>
  )
}
