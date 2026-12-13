import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { SellerProfile } from '../types'
import { SellerProfileDetails } from './seller-profile-details'
import { SellerProfileEditForm } from './seller-profile-edit-form'

export function BusinessInfoSection({ profile }: { profile: SellerProfile }) {
  const [editing, setEditing] = useState(false)
  const [notice, setNotice] = useState<string>()

  function close(message?: string) {
    setEditing(false)
    setNotice(message)
    requestAnimationFrame(() => document.getElementById('edit-business-info')?.focus())
  }

  return (
    <section aria-labelledby="business-info" className="border border-line bg-white p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="business-info" className="text-xl font-semibold text-forest">
          Business information
        </h2>
        {!editing && (
          <Button
            id="edit-business-info"
            variant="outline"
            size="sm"
            onClick={() => {
              setNotice(undefined)
              setEditing(true)
            }}
          >
            <Pencil aria-hidden className="size-4" /> Edit
          </Button>
        )}
      </div>

      <div role="status" aria-live="polite" className="empty:hidden">
        {notice && (
          <p className="mt-4 border border-line bg-sage/40 px-4 py-3 text-sm text-forest">
            {notice}
          </p>
        )}
      </div>

      <div className="mt-6">
        {editing ? (
          <SellerProfileEditForm
            profile={profile}
            onSaved={() => close('Business information updated.')}
            onCancel={() => close()}
            onUnchanged={() => close('No changes to save.')}
          />
        ) : (
          <SellerProfileDetails profile={profile} />
        )}
      </div>
    </section>
  )
}
