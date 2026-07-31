import { Link, NavLink, Outlet } from 'react-router-dom'
import { Heart, ShoppingCart, User, Pill, CheckCircle2, Moon, Sun, MapPin, Home } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useStoreSettings } from '../../hooks/useStoreSettings'
import SearchAutocomplete from '../common/SearchAutocomplete'
import WhatsAppButton from '../common/WhatsAppButton'

const SHOP_ADDRESS = '182/8 Brookfield Circle, Singena Agrahara, Electronic City, Bangalore - 560100'
const MAPS_URL = `https://maps.app.goo.gl/w3dE3yPF7ZB6Qkas6`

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
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3 lg:gap-6">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt={pharmacyName} className="h-10 w-auto max-w-[140px] object-contain" />
            ) : (
              <div className="h-10 w-auto max-w-[140px] rounded-lg bg-brand-500 flex items-center justify-center text-white">
                <span><img src="/favicon.png" alt={pharmacyName} className="h-10 w-auto max-w-[140px] object-contain" /></span>
              </div>
            )}
            <div className="leading-tight hidden sm:block">
              <p className="font-semibold text-gray-900 dark:text-white">{pharmacyName}</p>
              <p className="text-[10px] uppercase tracking-wide text-gray-400">Wide Range of Drugs &amp; Cosmetics</p>
            </div>
          </Link>

          <div className="flex-1 hidden md:block max-w-xl">
            <div className="border border-gray-200 dark:border-white/10 rounded-full px-4 py-2">
              <SearchAutocomplete
                placeholder="Search medicines, health products..."
                inputClassName="flex-1 text-sm outline-none bg-transparent dark:text-white dark:placeholder:text-gray-500 w-full"
              />
            </div>
          </div>

          <Link
            to="/"
            aria-label="Home"
            className="text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white shrink-0"
          >
            <Home size={20} />
          </Link>

          <nav className="hidden lg:flex items-center gap-5 shrink-0">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive ? 'text-brand-600' : 'text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white whitespace-nowrap"
            >
              <MapPin size={15} /> Visit Store
            </a>
          </nav>

          <div className="flex items-center gap-3 lg:gap-4 ml-auto lg:ml-0 shrink-0">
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
            <Link
              to={user ? '/account' : '/login'}
              className="flex items-center gap-1.5 text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <User size={20} />
              {!user && <span className="hidden sm:inline text-sm font-medium whitespace-nowrap">Login/Signup</span>}
            </Link>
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
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-1.5 text-sm text-gray-400 hover:text-brand-400"
            >
              <MapPin size={14} className="mt-0.5 shrink-0" />
              {SHOP_ADDRESS}
            </a>
            <p className="text-sm text-gray-400 mt-2">99164 94513 · 84890 36009</p>
          </div>
        </div>
      </footer>

      <WhatsAppButton />
    </div>
  )
}