import { useSearchParams } from 'react-router-dom'

export interface StorefrontFilters {
  search?: string
  domainId?: number
  categoryId?: number
  sellerId?: number
}

function toId(value: string | null) {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isNaN(n) ? undefined : n
}

/** Homepage filters live in the URL (?search=&domain=&category=&seller=) so they can be shared. */
export function useStorefrontFilters() {
  const [params, setParams] = useSearchParams()

  const filters: StorefrontFilters = {
    search: params.get('search')?.trim() || undefined,
    domainId: toId(params.get('domain')),
    categoryId: toId(params.get('category')),
    sellerId: toId(params.get('seller')),
  }

  function update(patch: Partial<StorefrontFilters>, options: { scrollToResults?: boolean } = {}) {
    const next = new URLSearchParams(params)
    const keys = {
      search: 'search',
      domainId: 'domain',
      categoryId: 'category',
      sellerId: 'seller',
    }
    for (const [field, value] of Object.entries(patch)) {
      const key = keys[field as keyof typeof keys]
      if (value === undefined || value === '') next.delete(key)
      else next.set(key, String(value))
    }
    // A category belongs to a domain, so changing domain resets it.
    if ('domainId' in patch && !('categoryId' in patch)) next.delete('category')
    setParams(next)
    if (options.scrollToResults) {
      setTimeout(() => document.getElementById('products')?.scrollIntoView(), 0)
    }
  }

  function clear() {
    setParams({})
  }

  const isFiltered = Object.values(filters).some((v) => v !== undefined)
  return { filters, update, clear, isFiltered }
}
