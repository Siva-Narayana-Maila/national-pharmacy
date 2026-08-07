
export function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

// Order-level discount rate, based only on the subtotal of medicine-eligible items.
export function getOrderDiscountRate(eligibleSubtotal) {
  if (eligibleSubtotal <= 0) return 0
  return eligibleSubtotal > 1000 ? 0.15 : 0.10
}

export function calculateOrderDiscount(items) {
  const eligibleSubtotal = roundMoney(
    items.filter((i) => i.is_medicine).reduce((sum, i) => sum + i.price * i.quantity, 0)
  )

  const orderRate = getOrderDiscountRate(eligibleSubtotal)

  let totalDiscount = 0
  const perItem = items.map((i) => {
    const lineTotal = roundMoney(i.price * i.quantity)
    const productRate = (i.discount_percent || 0) / 100
    const effectiveRate = i.is_medicine ? Math.max(productRate, orderRate) : productRate
    const discountAmount = roundMoney(lineTotal * effectiveRate)
    totalDiscount = roundMoney(totalDiscount + discountAmount)
    return { ...i, effectiveRate, discountAmount }
  })

  return { orderRate, eligibleSubtotal, perItem, totalDiscount }
}