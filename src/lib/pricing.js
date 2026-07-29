export function calculateDiscount(subtotal) {
  const rate = subtotal >= 1000 ? 0.15 : 0.10
  const amount = Math.round(subtotal * rate)
  return { rate, amount }
}