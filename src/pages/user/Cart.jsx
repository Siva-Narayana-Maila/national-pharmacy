import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, Pill, ShoppingBag, BadgePercent } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { calculateOrderDiscount, roundMoney } from '../../lib/pricing'

const DELIVERY_FEE = 0
const FREE_DELIVERY_THRESHOLD = 499

export default function Cart() {
  const { items, updateQuantity, removeItem, clearCart, subtotal } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  function handleCheckoutClick() {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } })
      return
    }
    navigate('/checkout')
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="h-16 w-16 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="text-gray-300" size={28} />
        </div>
        <h1 className="text-lg font-semibold text-gray-900">Your cart is empty</h1>
        <p className="text-sm text-gray-500 mt-1">Add a few medicines to get started.</p>
        <Link
          to="/medicines"
          className="inline-block mt-6 bg-brand-500 text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-brand-600"
        >
          Browse Medicines
        </Link>
      </div>
    )
  }

  const { orderRate, totalDiscount, perItem } = calculateOrderDiscount(items)
  const roundedSubtotal = roundMoney(subtotal)
  const discountedSubtotal = roundMoney(roundedSubtotal - totalDiscount)
  const deliveryFee = discountedSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
  const total = roundMoney(discountedSubtotal + deliveryFee)
  const remainingForFree = roundMoney(FREE_DELIVERY_THRESHOLD - discountedSubtotal)

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Shopping Cart</h1>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        <div>
          <div className="space-y-3">
            {items.map((item) => {
              const lineInfo = perItem.find((p) => p.id === item.id)
              const hasDiscount = lineInfo && lineInfo.effectiveRate > 0
              return (
                <div key={item.id} className="flex items-center gap-4 border border-gray-100 rounded-xl p-3">
                  <Link to={`/medicines/${item.id}`} className="h-16 w-16 shrink-0 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <Pill className="text-gray-300" size={24} />
                    )}
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link to={`/medicines/${item.id}`} className="text-sm font-medium text-gray-900 line-clamp-2">
                      {item.name}
                    </Link>
                    <p className="text-sm text-gray-900 font-semibold mt-1">
                      ₹{item.price}
                      {hasDiscount && (
                        <span className="text-xs text-brand-600 font-medium ml-2">
                          {Math.round(lineInfo.effectiveRate * 100)}% off
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 border border-gray-200 rounded-full px-1 py-1 shrink-0">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="h-7 w-7 flex items-center justify-center rounded-full hover:bg-gray-50 text-gray-600"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="h-7 w-7 flex items-center justify-center rounded-full hover:bg-gray-50 text-gray-600"
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-gray-400 hover:text-red-500 shrink-0"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )
            })}
          </div>

          <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 mt-4">
            Clear cart
          </button>
        </div>

        <div className="border border-gray-100 rounded-xl p-5 h-fit">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Order Summary</h2>

          {totalDiscount > 0 && (
            <div className="flex items-center gap-2 bg-brand-50 text-brand-700 text-xs font-medium px-3 py-2 rounded-lg mb-4">
              <BadgePercent size={14} />
              {Math.round(orderRate * 100)}% discount applied on eligible items
            </div>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{roundedSubtotal.toFixed(2)}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between text-brand-600">
                <span>Discount</span>
                <span>−₹{totalDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span>
            </div>
          </div>
          <div className="flex justify-between text-base font-semibold text-gray-900 border-t border-gray-100 mt-3 pt-3">
            <span>Total</span>
            <span>₹{total}</span>
          </div>

          <button
            onClick={handleCheckoutClick}
            className="mt-4 w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600"
          >
            Proceed to Checkout →
          </button>
        </div>
      </div>
    </div>
  )
}