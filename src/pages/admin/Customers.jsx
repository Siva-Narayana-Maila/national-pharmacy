import { useEffect, useState } from 'react'
import { Search, Users } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)

      const [{ data: profiles }, { data: orders }] = await Promise.all([
        supabase.from('profiles').select('id, full_name, email, phone, created_at').eq('role', 'customer'),
        supabase.from('orders').select('customer_id, total, city, created_at'),
      ])

      const merged = (profiles ?? []).map((p) => {
        const custOrders = (orders ?? []).filter((o) => o.customer_id === p.id)
        const totalSpent = custOrders.reduce((sum, o) => sum + Number(o.total), 0)
        const firstOrder = custOrders.length
          ? custOrders.reduce((earliest, o) => (new Date(o.created_at) < new Date(earliest.created_at) ? o : earliest))
          : null
        return {
          ...p,
          orderCount: custOrders.length,
          totalSpent,
          city: firstOrder?.city ?? '—',
          firstOrderDate: firstOrder?.created_at ?? null,
        }
      })

      setCustomers(merged)
      setLoading(false)
    }
    load()
  }, [])

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase()
    return !q ||
      c.full_name?.toLowerCase().includes(q) ||
      c.phone?.includes(q) ||
      c.city?.toLowerCase().includes(q)
  })

  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0)
  const avgOrderValue = customers.reduce((sum, c) => sum + c.orderCount, 0) > 0
    ? Math.round(totalRevenue / customers.reduce((sum, c) => sum + c.orderCount, 0))
    : 0

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
      <p className="text-sm text-gray-500 mt-1">View registered customers and their order history.</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 mb-6">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
          <p className="text-sm text-gray-500 mt-0.5">Total Customers</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-2xl font-bold text-gray-900">₹{totalRevenue}</p>
          <p className="text-sm text-gray-500 mt-0.5">Total Revenue</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-2xl font-bold text-gray-900">₹{avgOrderValue}</p>
          <p className="text-sm text-gray-500 mt-0.5">Avg Order Value</p>
        </div>
      </div>

      <div className="flex items-center gap-2 border border-gray-200 rounded-full px-4 py-2.5 mb-4 max-w-md">
        <Search size={16} className="text-gray-400" />
        <input
          value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or city..."
          className="flex-1 text-sm outline-none"
        />
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-x-auto">
        {loading ? (
          <p className="text-center text-gray-400 py-16">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users className="mx-auto text-gray-200 mb-3" size={40} />
            <p className="font-medium text-gray-900">No customers found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Orders</th>
                <th className="px-5 py-3 font-medium">Total Spent</th>
                <th className="px-5 py-3 font-medium">First Order</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="h-8 w-8 rounded-full bg-brand-600 text-white text-xs font-medium flex items-center justify-center">
                        {(c.full_name || 'U').charAt(0).toUpperCase()}
                      </span>
                      <span className="font-medium text-gray-900">{c.full_name || 'Unnamed'}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{c.email}</td>
                  <td className="px-5 py-3 text-gray-600">{c.phone || '—'}</td>
                  <td className="px-5 py-3 text-gray-600">{c.orderCount}</td>
                  <td className="px-5 py-3 font-medium text-brand-600">₹{c.totalSpent}</td>
                  <td className="px-5 py-3 text-gray-500">
                    {c.firstOrderDate
                      ? new Date(c.firstOrderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}