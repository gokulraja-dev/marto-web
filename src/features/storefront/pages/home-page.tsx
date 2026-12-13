import { useStorefrontFilters } from '../use-storefront-filters'
import { Hero } from '../components/hero'
import { DomainSection } from '../components/domain-section'
import { ProductSection } from '../components/product-section'
import { SellerSection } from '../components/seller-section'

export function HomePage() {
  const { filters, update, clear, isFiltered } = useStorefrontFilters()
  const toResults = { scrollToResults: true }

  return (
    <>
      <Hero
        search={filters.search}
        onSearch={(search) => update({ search }, toResults)}
        onPickDomain={(domainId) => update({ domainId }, toResults)}
      />
      <DomainSection
        selectedId={filters.domainId}
        onSelect={(domainId) => update({ domainId }, toResults)}
      />
      <ProductSection
        filters={filters}
        isFiltered={isFiltered}
        onChange={(patch) => update(patch)}
        onClear={clear}
      />
      <SellerSection
        selectedId={filters.sellerId}
        onSelect={(sellerId) => update({ sellerId }, toResults)}
      />
    </>
  )
}
