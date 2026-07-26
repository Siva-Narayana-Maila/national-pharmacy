import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Search, Heart, ShoppingCart, User, Menu, Pill } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import WhatsAppButton from '../common/WhatsAppButton'

export default function UserLayout() {
  const { totalItems } = useCart()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(e) {
    e.preventDefault()
    navigate(`/medicines?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="h-9 w-9 rounded-lg bg-brand-500 flex items-center justify-center text-white">
              <Pill size={18} />
            </span>
            <div className="leading-tight">
              <p className="font-semibold text-gray-900">National Pharmacy</p>
              <p className="text-[10px] uppercase tracking-wide text-gray-400">Clinical Pharmacy</p>
            </div>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 hidden sm:flex">
            <div className="w-full flex items-center gap-2 border border-gray-200 rounded-full px-4 py-2">
              <Search size={16} className="text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicines, health products..."
                className="flex-1 text-sm outline-none"
              />
            </div>
          </form>

          <div className="flex items-center gap-4 ml-auto sm:ml-0">
            <Link to="/wishlist" className="text-gray-500 hover:text-gray-900"><Heart size={20} /></Link>
            <Link to="/cart" className="relative text-gray-500 hover:text-gray-900">
              <ShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-brand-500 text-white text-[10px] flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
            <Link to="/account" className="text-gray-500 hover:text-gray-900"><User size={20} /></Link>
            <button className="text-gray-500 hover:text-gray-900 sm:hidden"><Menu size={20} /></button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-navy-900 text-gray-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <p className="text-white font-semibold mb-2">National Pharmacy</p>
            <p className="text-sm text-gray-400">
              Your trusted online pharmacy delivering genuine medicines safely to your doorstep.
            </p>
          </div>
          <div>
            <p className="text-white font-medium mb-2">Quick Links</p>
            <ul className="text-sm space-y-1 text-gray-400">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/medicines">Medicines</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-white font-medium mb-2">Customer Support</p>
            <p className="text-sm text-gray-400">24 Wellness Avenue, Bengaluru 560001</p>
            <p className="text-sm text-gray-400">1800-200-4400</p>
          </div>
        </div>
      </footer>

      <WhatsAppButton />
    </div>
  )
}