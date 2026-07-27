import { Link } from 'react-router-dom'
import { Heart, Pill, ShoppingCart, X } from 'lucide-react'
import { useWishlist } from '../../context/WishlistContext'
import { useCart } from '../../context/CartContext'

export default function Wishlist() {
  const { items, removeItem } = useWishlist()
  const { addItem } = useCart()

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="h-16 w-16 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-4">
          <Heart className="text-gray-300" size={28} />
        </div>
        <h1 className="text-lg font-semibold text-gray-900">Your wishlist is empty</h1>
        <p className="text-sm text-gray-500 mt-1">Tap the heart on any medicine to save it here.</p>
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
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-xl font-semibold text-gray-900 mb-1">My Wishlist</h1>
      <p className="text-sm text-gray-500 mb-6">{items.length} saved {items.length === 1 ? 'item' : 'items'}</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div key={item.id} className="border border-gray-100 rounded-xl overflow-hidden relative">
            <button
              onClick={() => removeItem(item.id)}
              className="absolute top-2 right-2 z-10 h-7 w-7 rounded-full bg-white shadow flex items-center justify-center text-gray-400 hover:text-red-500"
              aria-label={`Remove ${item.name} from wishlist`}
            >
              <X size={14} />
            </button>
            <Link to={`/medicines/${item.id}`}>
              <div className="aspect-square bg-gray-50 flex items-center justify-center">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <Pill className="text-gray-300" size={40} />
                )}
              </div>
            </Link>
            <div className="p-3">
              <Link to={`/medicines/${item.id}`}>
                <p className="text-sm font-medium text-gray-900 line-clamp-2">{item.name}</p>
                {item.brand && <p className="text-xs text-gray-400 mt-0.5">{item.brand}</p>}
              </Link>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-sm font-semibold text-gray-900">₹{item.price}</span>
                {item.mrp && item.mrp > item.price && (
                  <span className="text-xs text-gray-400 line-through">₹{item.mrp}</span>
                )}
              </div>
              <button
                onClick={() => addItem(item)}
                className="mt-2 w-full flex items-center justify-center gap-1.5 text-sm font-medium py-2 rounded-lg bg-brand-500 text-white hover:bg-brand-600"
              >
                <ShoppingCart size={16} /> Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}