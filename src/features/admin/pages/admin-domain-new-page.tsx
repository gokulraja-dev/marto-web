import { useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useCreateDomain } from '../api/use-admin'
import { DomainForm } from '../components/domain-form'

export function AdminDomainNewPage() {
  useDocumentTitle('New domain')
  const navigate = useNavigate()
  const create = useCreateDomain()

  return (
    <div className="surface max-w-2xl p-5 sm:p-8">
      <h2 className="text-xl font-semibold text-forest">Create a domain</h2>
      <p className="mt-1 mb-6 text-sm text-ink-muted">
        New domains are active immediately. You can add images on the next screen.
      </p>
      <DomainForm
        submitLabel="Create domain"
        pending={create.isPending}
        onCancel={() => navigate('/admin/domains')}
        onSubmit={async (v) => {
          const created = await create.mutateAsync({
            name: v.name,
            description: v.description || null,
          })
          navigate(`/admin/domains/${created.id}`, { replace: true })
        }}
      />
    </div>
  )
}
