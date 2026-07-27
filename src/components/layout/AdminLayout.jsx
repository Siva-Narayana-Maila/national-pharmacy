import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutGrid, Pill, ShoppingBag, Users, BarChart3, FileSpreadsheet, Settings, Store, LogOut, Plus,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useStoreSettings } from '../../hooks/useStoreSettings'

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/admin/medicines', label: 'Medicines', icon: Pill },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/export-sales', label: 'Export Sales', icon: FileSpreadsheet },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout() {
  const { signOut, profile, user } = useAuth()
  const { settings } = useStoreSettings()
  const pharmacyName = settings?.pharmacy_name || 'NATIONAL PHARMA'
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-64 shrink-0 bg-white border-r border-gray-100 flex flex-col">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-100">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt={pharmacyName} className="h-10 w-10 rounded-xl object-cover" />
          ) : (
            <span className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center text-white">
              <Plus size={20} strokeWidth={3} />
            </span>
          )}
          <div>
            <p className="text-gray-900 font-bold leading-tight">{pharmacyName}</p>
            <p className="text-xs text-gray-400">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-brand-500 text-white' : 'text-gray-600 hover:bg-gray-50'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-3 border-t border-gray-100 space-y-2">
          <a 
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50"
          >
            <Store size={16} />
            View store
          </a>
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-50">
            <span className="h-8 w-8 rounded-full bg-gray-200 text-gray-600 text-sm font-medium flex items-center justify-center">
              {(profile?.full_name || 'A').charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 truncate">{profile?.full_name || 'Store Administrator'}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
            <button onClick={handleLogout} aria-label="Log out" className="text-gray-400 hover:text-red-500">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <Outlet />
      </div>
    </div>
  )
}