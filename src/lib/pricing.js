// Auto-applied discount tiers: under ₹1000 subtotal gets 10% off, ₹1000+ gets 15% off.
export function calculateDiscount(subtotal) {
  const rate = subtotal >= 1000 ? 0.15 : 0.10
  const amount = Math.round(subtotal * rate)
  return { rate, amount }
}