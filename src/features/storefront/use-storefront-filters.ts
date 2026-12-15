import { useSearchParams } from 'react-router-dom'

export interface StorefrontFilters {
  search?: string
  domainId?: number
  categoryId?: number
  sellerId?: number
  minPrice?: number
  maxPrice?: number
  page?: number
}

const KEYS: Record<keyof StorefrontFilters, string> = {
  search: 'search',
  domainId: 'domain',
  categoryId: 'category',
  sellerId: 'seller',
  minPrice: 'min',
  maxPrice: 'max',
  page: 'page',
}

function toId(value: string | null) {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isNaN(n) || n < 1 ? undefined : n
}
function toPrice(value: string | null) {
  if (value === null || value.trim() === '') return undefined
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

/** Build the homepage URL for a filter set (pagination links, domain tiles, chips). */
export function storefrontHref(filters: StorefrontFilters, hash = '#products') {
  const next = new URLSearchParams()
  for (const [field, key] of Object.entries(KEYS)) {
    const v = filters[field as keyof StorefrontFilters]
    if (v !== undefined && v !== '' && !(field === 'page' && v === 1)) next.set(key, String(v))
  }
  const qs = next.toString()
  return `/${qs ? `?${qs}` : ''}${hash}`
}

/**
 * Homepage filters live in the URL (?search=&domain=&category=&seller=&min=&max=&page=) so
 * they can be shared. Any change other than `page` resets to page 1.
 */
export function useStorefrontFilters() {
  const [params, setParams] = useSearchParams()

  const filters: StorefrontFilters = {
    search: params.get('search')?.trim() || undefined,
    domainId: toId(params.get('domain')),
    categoryId: toId(params.get('category')),
    sellerId: toId(params.get('seller')),
    minPrice: toPrice(params.get('min')),
    maxPrice: toPrice(params.get('max')),
    page: toId(params.get('page')),
  }

  function update(patch: Partial<StorefrontFilters>, options: { scrollToResults?: boolean } = {}) {
    const next = new URLSearchParams(params)
    for (const [field, value] of Object.entries(patch)) {
      const key = KEYS[field as keyof StorefrontFilters]
      if (value === undefined || value === '') next.delete(key)
      else next.set(key, String(value))
    }
    // A category belongs to a domain, so changing domain resets it.
    if ('domainId' in patch && !('categoryId' in patch)) next.delete('category')
    if (!('page' in patch)) next.delete('page')
    setParams(next)
    if (options.scrollToResults) {
      setTimeout(() => document.getElementById('products')?.scrollIntoView(), 0)
    }
  }

  function clear() {
    setParams({})
  }

  const filterKeys = [
    'search',
    'domainId',
    'categoryId',
    'sellerId',
    'minPrice',
    'maxPrice',
  ] as const
  const isFiltered = filterKeys.some((k) => filters[k] !== undefined)
  return { filters, update, clear, isFiltered }
}
