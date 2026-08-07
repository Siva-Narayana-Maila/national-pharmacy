import { createContext, useContext, useEffect, useState, useRef } from 'react'

const CartContext = createContext(undefined)
const STORAGE_KEY = 'national-pharmacy-cart'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch { return [] }
  })
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  function showToast(message) {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message })
    toastTimer.current = setTimeout(() => setToast(null), 1000)
  }
// variant (optional): { id, label, price, mrp, discount_percent, image_url }
  // When present, the cart line is keyed by medicine+variant so different sizes of
  // the same medicine sit as separate lines instead of merging into one.
  function addItem(medicine, qty = 1, variant = null) {
    const lineId = variant ? `${medicine.id}:${variant.id}` : medicine.id

    setItems((prev) => {
      const existing = prev.find((i) => i.id === lineId)
      if (existing) {
        return prev.map((i) => (i.id === lineId ? { ...i, quantity: i.quantity + qty } : i))
      }
      return [...prev, {
        id: lineId,
        medicineId: medicine.id,
        variantId: variant?.id ?? null,
        variantLabel: variant?.label ?? null,
        name: variant ? `${medicine.name} (${variant.label})` : medicine.name,
        image_url: variant?.image_url || medicine.image_url,
        price: variant ? variant.price : (medicine.price ?? 0),
        mrp: variant ? (variant.mrp ?? null) : (medicine.mrp ?? null),
        is_medicine: medicine.is_medicine ?? true,
        discount_percent: variant ? (variant.discount_percent ?? 0) : (medicine.discount_percent ?? 0),
        quantity: qty,
      }]
    })
    showToast(`${variant ? `${medicine.name} (${variant.label})` : medicine.name} added to cart`)
  }

  function updateQuantity(id, quantity) {
    if (quantity <= 0) return removeItem(id)
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)))
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  function clearCart() { setItems([]) }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, totalItems, subtotal, toast }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (ctx === undefined) throw new Error('useCart must be used within CartProvider')
  return ctx
}