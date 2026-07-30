import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutGrid, Pill, ShoppingBag, Users, BarChart3, FileSpreadsheet, Settings, Store, LogOut, Plus, Bell, CheckCheck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useStoreSettings } from '../../hooks/useStoreSettings'
import { useAdminNotifications } from '../../context/AdminNotificationsContext'
import NewOrderReviewModal from '../admin/NewOrderReviewModal'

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
  const { notifications, unreadCount, toast, markAllRead, clearAll } = useAdminNotifications()
  const [showNotifications, setShowNotifications] = useState(false)
  const [reviewOrderId, setReviewOrderId] = useState(null)

  async function handleLogout() {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {toast && (
        <button
          key={toast.id}
          onClick={() => setReviewOrderId(toast.orderId)}
          className="fixed top-4 right-4 z-50 bg-navy-900 text-white text-base font-medium px-5 py-4 rounded-xl shadow-xl flex items-center gap-3 hover:bg-navy-800 transition-colors"
        >
          <span className="h-9 w-9 rounded-full bg-brand-500/20 flex items-center justify-center shrink-0">
            <Bell size={18} className="text-brand-400" />
          </span>
          {toast.message}
        </button>
      )}

      <aside className="w-64 shrink-0 bg-white border-r border-gray-100 flex flex-col">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-100">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt={pharmacyName} className="h-10 w-auto max-w-[140px] object-contain" />
          ) : (
            <span className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center text-white">
              <span><img src="/favicon.png" alt={pharmacyName} className="h-10 w-auto max-w-[140px] object-contain" /></span>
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
        <div className="flex items-center justify-end px-6 py-3 border-b border-gray-100 bg-white relative">
          <button
            onClick={() => { setShowNotifications((s) => !s); if (!showNotifications) markAllRead() }}
            className="relative text-gray-500 hover:text-gray-900"
            aria-label="Notifications"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute top-full right-6 mt-1 w-96 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden z-40">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <p className="text-base font-semibold text-gray-900">New Orders</p>
                {notifications.length > 0 && (
                  <button onClick={clearAll} className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
                    <CheckCheck size={14} /> Clear all
                  </button>
                )}
              </div>
              <div className="max-h-[28rem] overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-10">No new orders yet.</p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        setShowNotifications(false)
                        setReviewOrderId(n.id)
                      }}
                      className="w-full text-left px-5 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
                    >
                      <p className="text-sm text-gray-900">
                        Order <span className="font-medium">#{n.orderNumber}</span> — <span className="font-medium">₹{n.total}</span>
                      </p>
                      <p className="text-sm text-gray-500 mt-0.5">{n.customerName}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(n.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <Outlet />
      </div>
      {reviewOrderId && (
        <NewOrderReviewModal orderId={reviewOrderId} onClose={() => setReviewOrderId(null)} />
      )}
    </div>
  )
}