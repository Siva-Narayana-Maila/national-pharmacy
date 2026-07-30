// Order-level discount rate, based only on the subtotal of medicine-eligible items.
export function getOrderDiscountRate(eligibleSubtotal) {
  if (eligibleSubtotal <= 0) return 0
  return eligibleSubtotal > 1000 ? 0.15 : 0.10
}

/**
 * items: [{ id, price, quantity, is_medicine, discount_percent }]
 *
 * For medicine-eligible items: the item's own product discount is "topped up" to
 * reach the order-level rate (never stacked, never reduced below its own rate if
 * that's already higher). Non-eligible items only ever get their own product discount.
 */
export function calculateOrderDiscount(items) {
  const eligibleSubtotal = items
    .filter((i) => i.is_medicine)
    .reduce((sum, i) => sum + i.price * i.quantity, 0)

  const orderRate = getOrderDiscountRate(eligibleSubtotal)

  let totalDiscount = 0
  const perItem = items.map((i) => {
    const lineTotal = i.price * i.quantity
    const productRate = (i.discount_percent || 0) / 100
    const effectiveRate = i.is_medicine ? Math.max(productRate, orderRate) : productRate
    const discountAmount = Math.round(lineTotal * effectiveRate)
    totalDiscount += discountAmount
    return { ...i, effectiveRate, discountAmount }
  })

  return { orderRate, eligibleSubtotal, perItem, totalDiscount }
}