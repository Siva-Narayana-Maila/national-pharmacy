import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Eye, X, Package, MapPin, Phone, Mail, Download } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { generateOrderBill } from '../../lib/generateOrderBill'

const BILLABLE_STATUSES = ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered']

const STATUSES = ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']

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

function OrderDetailModal({ order, onClose, onDownloadBill }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Order #{order.order_number}</h2>
          <div className="flex items-center gap-3">
            {BILLABLE_STATUSES.includes(order.status) && (
              <button
                onClick={() => onDownloadBill(order)}
                className="flex items-center gap-1.5 text-sm text-brand-600 font-medium hover:text-brand-700"
              >
                <Download size={14} /> Bill
              </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Items</h3>
            <ul className="space-y-1.5">
              {order.order_items.map((item) => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">{item.medicine_name} × {item.quantity}</span>
                  <span className="text-gray-900 font-medium">₹{item.subtotal}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-gray-100 mt-2 pt-2 flex justify-between text-sm font-semibold text-gray-900">
              <span>Total</span>
              <span>₹{order.total}</span>
            </div>
          </div>

          <div className="space-y-2 border-t border-gray-100 pt-4">
            <p className="flex items-center gap-2 text-sm text-gray-600">
              <Phone size={14} className="text-gray-400" /> {order.phone}
            </p>
            {order.email && (
              <p className="flex items-center gap-2 text-sm text-gray-600">
                <Mail size={14} className="text-gray-400" /> {order.email}
              </p>
            )}
            <p className="flex items-start gap-2 text-sm text-gray-600">
              <MapPin size={14} className="text-gray-400 mt-0.5" />
              {order.address}, {order.city}, {order.state} — {order.pincode}
            </p>
            <p className="flex items-center gap-2 text-sm text-gray-600">
              <Package size={14} className="text-gray-400" /> Cash on Delivery
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Orders() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [orders, setOrders] = useState([])
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewingOrder, setViewingOrder] = useState(null)

  async function loadOrders(isBackground = false) {
    if (!isBackground) setLoading(true)
    const [{ data, error }, { data: settingsData }] = await Promise.all([
      supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
      supabase.from('store_settings').select('*').eq('id', 1).single(),
    ])
    if (!error) setOrders(data ?? [])
    setSettings(settingsData ?? null)
    setLoading(false)
  }

  useEffect(() => {
    loadOrders()
    const interval = setInterval(() => loadOrders(true), 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const openOrderId = searchParams.get('open')
    if (openOrderId && orders.length > 0) {
      const match = orders.find((o) => o.id === openOrderId)
      if (match) {
        setViewingOrder(match)
        setSearchParams({}, { replace: true })
      }
    }
  }, [orders, searchParams])

  useEffect(() => {
    if (!viewingOrder) return
    const updated = orders.find((o) => o.id === viewingOrder.id)
    if (updated && updated !== viewingOrder) setViewingOrder(updated)
  }, [orders])

  function handleDownloadBill(order) {
    generateOrderBill(order, settings)
  }

  async function handleStatusChange(orderId, newStatus) {
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId)
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)))
  }

  const filtered = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter
    const q = search.toLowerCase()
    const matchesSearch = !q ||
      o.order_number.toLowerCase().includes(q) ||
      o.full_name.toLowerCase().includes(q) ||
      o.phone.includes(q)
    return matchesStatus && matchesSearch
  })

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
      <p className="text-sm text-gray-500 mt-1">Review and manage customer orders.</p>

      <div className="flex flex-wrap items-center gap-3 mt-6 mb-4">
        <div className="flex items-center gap-2 border border-gray-200 rounded-full px-4 py-2.5 flex-1 min-w-[240px]">
          <Search size={16} className="text-gray-400" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, name, or phone..."
            className="flex-1 text-sm outline-none"
          />
        </div>
        <select
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-full px-4 py-2.5 text-sm outline-none"
        >
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{formatStatus(s)}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-x-auto">
        {loading ? (
          <p className="text-center text-gray-400 py-16">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="font-medium text-gray-900">No orders found</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filter.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Order ID</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Items</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Payment</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">View</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium text-gray-900">#{order.order_number}</td>
                  <td className="px-5 py-3">
                    <p className="text-gray-900">{order.full_name}</p>
                    <p className="text-xs text-gray-400">{order.phone}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{order.order_items.length}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">₹{order.total}</td>
                  <td className="px-5 py-3 text-gray-600 uppercase text-xs">{order.payment_method}</td>
                  <td className="px-5 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`text-xs font-medium px-2.5 py-1.5 rounded-full border-0 outline-none ${STATUS_STYLES[order.status]}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{formatStatus(s)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-3">
                      {BILLABLE_STATUSES.includes(order.status) && (
                        <button
                          onClick={() => handleDownloadBill(order)}
                          aria-label="Download bill"
                          className="text-gray-400 hover:text-brand-600"
                        >
                          <Download size={16} />
                        </button>
                      )}
                      <button onClick={() => setViewingOrder(order)} className="text-gray-400 hover:text-brand-600">
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {viewingOrder && (
        <OrderDetailModal
          order={viewingOrder}
          onClose={() => setViewingOrder(null)}
          onDownloadBill={handleDownloadBill}
        />
      )}
    </div>
  )
}