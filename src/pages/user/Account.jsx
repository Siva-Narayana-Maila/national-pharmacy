import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { LogOut, User, Pill, Package, ChevronDown, ChevronUp } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabaseClient'

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-blue-50 text-blue-700',
  packed: 'bg-purple-50 text-purple-700',
  shipped: 'bg-purple-50 text-purple-700',
  out_for_delivery: 'bg-indigo-50 text-indigo-700',
  delivered: 'bg-brand-50 text-brand-700',
  cancelled: 'bg-red-50 text-red-700',
}

function formatStatus(status) {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function OrderCard({ order }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div>
          <p className="text-sm font-medium text-gray-900">#{order.order_number}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            {' · '}₹{order.total}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[order.status] ?? 'bg-gray-50 text-gray-600'}`}>
            {formatStatus(order.status)}
          </span>
          {open ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100 px-4 py-3">
          <ul className="space-y-2">
            {order.order_items.map((item) => (
              <li key={item.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-600">
                  <Pill size={14} className="text-gray-300" />
                  {item.medicine_name} × {item.quantity}
                </span>
                <span className="text-gray-900 font-medium">₹{item.subtotal}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between text-sm text-gray-500">
            <span>Delivering to</span>
            <span className="text-right text-gray-700">{order.city}, {order.state}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Account() {
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadOrders() {
      if (!user) return
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false })

      if (!error) setOrders(data ?? [])
      setLoading(false)
    }
    loadOrders()
  }, [user])

  async function handleLogout() {
    await signOut()
    navigate('/')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <span className="inline-flex h-12 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
          <User size={22} />
        </span>
        <h1 className="text-xl font-semibold text-gray-900">{profile?.full_name || 'Your Account'}</h1>
        <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
      </div>

      <div className="border border-gray-100 rounded-xl divide-y divide-gray-100 mb-8">
        <div className="px-4 py-3 flex justify-between text-sm">
          <span className="text-gray-500">Phone</span>
          <span className="text-gray-900">{profile?.phone || '—'}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Package size={18} className="text-gray-400" />
        <h2 className="text-sm font-semibold text-gray-900">My Orders</h2>
      </div>

      {loading ? (
        <p className="text-center text-gray-400 py-10 text-sm">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-10 border border-gray-100 rounded-xl">
          <p className="text-sm text-gray-500">You haven't placed any orders yet.</p>
          <Link to="/medicines" className="inline-block mt-3 text-brand-600 text-sm font-medium">
            Browse Medicines →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}

      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 mt-8 border border-red-200 text-red-500 text-sm font-medium py-3 rounded-full hover:bg-red-50"
      >
        <LogOut size={16} /> Log Out
      </button>
    </div>
  )
}