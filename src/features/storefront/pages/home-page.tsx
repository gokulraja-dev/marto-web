import { useStorefrontFilters } from '../use-storefront-filters'
import { DomainSection } from '../components/domain-section'
import { EditorialBand } from '../components/editorial-band'
import { Hero } from '../components/hero'
import { ProductSection } from '../components/product-section'
import { SellerSection } from '../components/seller-section'
import { ValueStrip } from '../components/value-strip'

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
      <ValueStrip />
      <DomainSection
        selectedId={filters.domainId}
        onSelect={(domainId) => update({ domainId }, toResults)}
      />
      <ProductSection
        filters={filters}
        isFiltered={isFiltered}
        onChange={(patch) => update(patch, 'page' in patch ? toResults : {})}
        onClear={clear}
      />
      <SellerSection
        selectedId={filters.sellerId}
        onSelect={(sellerId) => update({ sellerId }, toResults)}
      />
      <EditorialBand />
    </>
  )
}
