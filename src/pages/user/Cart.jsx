import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, Pill, ShoppingBag } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'

export default function Cart() {
  const { items, updateQuantity, removeItem, clearCart, totalItems } = useCart()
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Shopping Cart</h1>
        <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600">
          Clear cart
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 border border-gray-100 rounded-xl p-3"
          >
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
        ))}
      </div>

      <div className="mt-8 border border-gray-100 rounded-xl p-5">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Items in cart</span>
          <span className="font-medium text-gray-900">{totalItems}</span>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Pricing is confirmed by our pharmacist after order review. You'll pay via Cash on Delivery.
        </p>
        <button
          onClick={handleCheckoutClick}
          className="mt-4 w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600"
        >
          Proceed to Checkout →
        </button>
      </div>
    </div>
  )
}