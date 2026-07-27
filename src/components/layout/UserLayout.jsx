import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Search, Heart, ShoppingCart, User, Menu, Pill, CheckCircle2, Moon, Sun } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useStoreSettings } from '../../hooks/useStoreSettings'
import WhatsAppButton from '../common/WhatsAppButton'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/medicines', label: 'Medicines' },
  { to: '/categories', label: 'Categories' },
]

export default function UserLayout() {
  const { totalItems, toast } = useCart()
  const { totalItems: wishlistCount } = useWishlist()
  const { isDark, toggleTheme } = useTheme()
  const { user } = useAuth()
  const { settings } = useStoreSettings()
  const pharmacyName = settings?.pharmacy_name || 'NATIONAL PHARMA'
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(e) {
    e.preventDefault()
    navigate(`/medicines?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-navy-900">
      {toast && (
        <div
          key={toast.id}
          className="toast-banner fixed top-4 left-1/2 z-50 flex items-center gap-2 bg-navy-900 text-white text-sm font-medium px-4 py-2.5 rounded-full shadow-lg"
        >
          <CheckCircle2 size={16} className="text-brand-400" />
          {toast.message}
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white dark:bg-navy-800 border-b border-gray-100 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt={pharmacyName} className="h-9 w-9 rounded-lg object-cover" />
            ) : (
              <span className="h-9 w-9 rounded-lg bg-brand-500 flex items-center justify-center text-white">
                <Pill size={18} />
              </span>
            )}
            <div className="leading-tight">
              <p className="font-semibold text-gray-900 dark:text-white">{pharmacyName}</p>
              <p className="text-[10px] uppercase tracking-wide text-gray-400">Wide Range of Drugs &amp; Cosmetics</p>
            </div>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 hidden md:flex">
            <div className="w-full flex items-center gap-2 border border-gray-200 dark:border-white/10 rounded-full px-4 py-2">
              <Search size={16} className="text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicines, health products..."
                className="flex-1 text-sm outline-none bg-transparent dark:text-white dark:placeholder:text-gray-500"
              />
            </div>
          </form>

          <nav className="hidden lg:flex items-center gap-6 shrink-0">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-brand-600' : 'text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-4 ml-auto lg:ml-0">
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link to="/wishlist" className="relative text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-brand-500 text-white text-[10px] flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link to="/cart" className="relative text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              <ShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-brand-500 text-white text-[10px] flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
            <Link to={user ? '/account' : '/login'} className="text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              <User size={20} />
            </Link>
            <button className="text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white lg:hidden">
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-navy-900 text-gray-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <p className="text-white font-semibold mb-2">{pharmacyName}</p>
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
            <p className="text-sm text-gray-400">182/8 Brookfield Circle, Singena Agrahara, Electronic City, Bangalore - 560100</p>
            <p className="text-sm text-gray-400">99164 94513 · 84890 36009</p>
          </div>
        </div>
      </footer>

      <WhatsAppButton />
    </div>
  )
}