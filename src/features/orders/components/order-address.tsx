import type { Order } from '../types'

/** The delivery address snapshot saved on the order, independent of the buyer's address book. */
export function OrderAddress({ order }: { order: Order }) {
  return (
    <address className="[overflow-wrap:anywhere] text-sm not-italic leading-relaxed text-charcoal">
      <span className="font-medium text-forest">{order.delivery_full_name}</span>
      <br />
      <span className="font-mono text-ink-muted">{order.delivery_phone}</span>
      <br />
      {order.delivery_address_line_1}
      {order.delivery_address_line_2 && (
        <>
          <br />
          {order.delivery_address_line_2}
        </>
      )}
      <br />
      {order.delivery_city}, {order.delivery_state} {order.delivery_postal_code}
      <br />
      {order.delivery_country}
      {order.delivery_landmark && (
        <>
          <br />
          <span className="text-ink-muted">Landmark: {order.delivery_landmark}</span>
        </>
      )}
    </address>
  )
}
