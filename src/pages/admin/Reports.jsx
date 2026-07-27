import { useEffect, useMemo, useState } from 'react'
import { ShoppingCart, TrendingUp, Wallet, Users, Clock, Download } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { supabase } from '../../lib/supabaseClient'

const RANGE_OPTIONS = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
  { key: 'custom', label: 'Custom' },
]

function toISODate(d) {
  return d.toISOString().slice(0, 10)
}

function getRangeDates(rangeKey, customFrom, customTo) {
  const to = new Date()
  const from = new Date()

  if (rangeKey === 'daily') from.setDate(to.getDate() - 1)
  else if (rangeKey === 'weekly') from.setDate(to.getDate() - 7)
  else if (rangeKey === 'monthly') from.setDate(to.getDate() - 30)
  else if (rangeKey === 'yearly') from.setFullYear(to.getFullYear() - 1)
  else if (rangeKey === 'custom') {
    return { from: customFrom, to: customTo }
  }

  return { from: toISODate(from), to: toISODate(to) }
}

function StatCard({ icon: Icon, iconBg, iconColor, value, label }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <span className={`h-10 w-10 rounded-lg flex items-center justify-center ${iconBg} ${iconColor}`}>
        <Icon size={18} />
      </span>
      <p className="text-2xl font-bold text-gray-900 mt-4">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
    </div>
  )
}

export default function Reports() {
  const [rangeKey, setRangeKey] = useState('monthly')
  const [customFrom, setCustomFrom] = useState(toISODate(new Date(Date.now() - 30 * 86400000)))
  const [customTo, setCustomTo] = useState(toISODate(new Date()))
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const { from, to } = getRangeDates(rangeKey, customFrom, customTo)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('orders')
        .select('id, customer_id, total, status, created_at')
        .gte('created_at', `${from}T00:00:00`)
        .lte('created_at', `${to}T23:59:59`)
        .order('created_at', { ascending: true })
      if (!error) setOrders(data ?? [])
      setLoading(false)
    }
    load()
  }, [from, to])

  const stats = useMemo(() => {
    const completed = orders.filter((o) => o.status === 'delivered')
    const pending = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status))
    const revenue = completed.reduce((sum, o) => sum + Number(o.total), 0)
    const uniqueCustomers = new Set(orders.map((o) => o.customer_id).filter(Boolean)).size
    return {
      totalOrders: orders.length,
      completed: completed.length,
      revenue,
      customers: uniqueCustomers,
      pending: pending.length,
    }
  }, [orders])

  const chartData = useMemo(() => {
    const byDate = {}
    orders.forEach((o) => {
      const day = o.created_at.slice(0, 10)
      if (!byDate[day]) byDate[day] = { date: day, orders: 0, revenue: 0 }
      byDate[day].orders += 1
      if (o.status === 'delivered') byDate[day].revenue += Number(o.total)
    })
    return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)).map((d) => ({
      ...d,
      label: new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    }))
  }, [orders])

  function handleExport() {
    window.location.href = `/admin/export-sales?from=${from}&to=${to}`
  }

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales Reports</h1>
          <p className="text-sm text-gray-500 mt-1">Analyse sales across daily, weekly, monthly, or custom ranges.</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-brand-500 text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-brand-600"
        >
          <Download size={16} /> Export to Excel
        </button>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5 mb-6">
        <div className="flex flex-wrap gap-2 mb-4">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setRangeKey(opt.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                rangeKey === opt.key ? 'bg-brand-500 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {rangeKey === 'custom' && (
          <div className="flex flex-wrap items-end gap-4 mb-2">
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wide">From</label>
              <input
                type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)}
                className="block mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wide">To</label>
              <input
                type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)}
                className="block mt-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>
        )}

        <p className="text-xs text-gray-400">
          {new Date(from).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          {' — '}
          {new Date(to).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <StatCard icon={ShoppingCart} iconBg="bg-blue-50" iconColor="text-blue-500" value={stats.totalOrders} label="Total Orders" />
        <StatCard icon={TrendingUp} iconBg="bg-brand-50" iconColor="text-brand-600" value={stats.completed} label="Completed" />
        <StatCard icon={Wallet} iconBg="bg-purple-50" iconColor="text-purple-500" value={`₹${stats.revenue}`} label="Revenue" />
        <StatCard icon={Users} iconBg="bg-indigo-50" iconColor="text-indigo-500" value={stats.customers} label="Customers" />
        <StatCard icon={Clock} iconBg="bg-amber-50" iconColor="text-amber-500" value={stats.pending} label="Pending" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Orders Over Time</h2>
          {loading ? (
            <p className="text-sm text-gray-400 py-16 text-center">Loading…</p>
          ) : chartData.length === 0 ? (
            <p className="text-sm text-gray-400 py-16 text-center">No data for this range.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Revenue Over Time</h2>
          {loading ? (
            <p className="text-sm text-gray-400 py-16 text-center">Loading…</p>
          ) : chartData.length === 0 ? (
            <p className="text-sm text-gray-400 py-16 text-center">No data for this range.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}