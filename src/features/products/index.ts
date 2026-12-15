// Public API of the products feature. Other features import only from here.
export { ProductCard } from './components/product-card'
export { useDiscoveryProducts, useDiscoveryProduct } from './api/discovery-products'
export type {
  Product,
  ProductDetail,
  ProductFilters,
  ProductImage,
  ProductList,
  ProductSummary,
} from './types'
export { stockInfo } from './stock'
export type { StockInfo } from './stock'
export { ProductGrid } from './components/product-grid'
export { ProductGridSkeleton } from './components/product-grid-skeleton'
