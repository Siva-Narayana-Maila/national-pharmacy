import { createContext, useContext, useEffect, useState } from 'react'

const WishlistContext = createContext(undefined)
const STORAGE_KEY = 'national-pharmacy-wishlist'

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch { return [] }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  function isWishlisted(id) {
    return items.some((i) => i.id === id)
  }

  function toggleWishlist(medicine) {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === medicine.id)
      if (exists) return prev.filter((i) => i.id !== medicine.id)
      return [...prev, {
        id: medicine.id,
        name: medicine.name,
        brand: medicine.brand,
        image_url: medicine.image_url,
        price: medicine.price,
        mrp: medicine.mrp ?? null,
      }]
    })
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  return (
    <WishlistContext.Provider value={{ items, isWishlisted, toggleWishlist, removeItem, totalItems: items.length }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (ctx === undefined) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}