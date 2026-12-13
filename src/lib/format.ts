// The API returns a bare number with no currency field. Marto's sellers are in India, so prices
// are shown in INR. Revisit if the backend adds a currency.
const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

export function formatPrice(price: number) {
  return inr.format(price)
}

export function formatQuantity(value: number) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 }).format(value)
}

/** Avoid float noise like 0.30000000000000004 when stepping decimal quantities. */
export function roundQuantity(value: number) {
  return Number(value.toFixed(3))
}
