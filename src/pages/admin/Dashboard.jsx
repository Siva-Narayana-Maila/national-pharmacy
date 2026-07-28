import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingCart, Users, Pill, CalendarDays, TrendingUp, Wallet, ArrowRight,
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { supabase } from '../../lib/supabaseClient'

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  packed: '#8b5cf6',
  shipped: '#8b5cf6',
  out_for_delivery: '#6366f1',
  delivered: '#10b981',
  cancelled: '#ef4444',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function StatCard({ icon: Icon, iconBg, iconColor, value, label, sublabel }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <span className={`h-10 w-10 rounded-lg flex items-center justify-center ${iconBg} ${iconColor}`}>
        <Icon size={18} />
      </span>
      <p className="text-2xl font-bold text-gray-900 mt-4">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      {sublabel && <p className="text-xs text-gray-400">{sublabel}</p>}
    </div>
  )
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalOrders: 0, totalCustomers: 0, totalMedicines: 0,
    todayOrders: 0, monthOrders: 0, totalRevenue: 0,
  })
  const [salesTrend, setSalesTrend] = useState([])
  const [monthlyRevenue, setMonthlyRevenue] = useState([])
  const [statusData, setStatusData] = useState([])
  const [topMedicines, setTopMedicines] = useState([])
  const [recentOrders, setRecentOrders] = useState([])

  useEffect(() => {
    async function load(isBackground = false) {
      if (!isBackground) setLoading(true)

      const [{ data: orders }, { count: customerCount }, { count: medicineCount }, { data: orderItems }] = await Promise.all([
        supabase.from('orders').select('id, full_name, total, status, created_at').order('created_at', { ascending: false }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
        supabase.from('medicines').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('order_items').select('medicine_name, quantity'),
      ])

      const allOrders = orders ?? []
      const now = new Date()
      const todayStr = now.toDateString()

      const todayOrders = allOrders.filter((o) => new Date(o.created_at).toDateString() === todayStr).length
      const monthOrders = allOrders.filter((o) => {
        const d = new Date(o.created_at)
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      }).length
      const totalRevenue = allOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.total), 0)

      setStats({
        totalOrders: allOrders.length,
        totalCustomers: customerCount ?? 0,
        totalMedicines: medicineCount ?? 0,
        todayOrders,
        monthOrders,
        totalRevenue,
      })

      // Sales trend: last 7 days, order count per day
      const trend = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const count = allOrders.filter((o) => new Date(o.created_at).toDateString() === d.toDateString()).length
        trend.push({ day: DAYS_SHORT[d.getDay()], value: count })
      }
      setSalesTrend(trend)

      // Monthly revenue: completed (delivered) orders, current year
      const revenueByMonth = MONTHS.map((m, idx) => {
        const total = allOrders
          .filter((o) => o.status === 'delivered')
          .filter((o) => {
            const d = new Date(o.created_at)
            return d.getMonth() === idx && d.getFullYear() === now.getFullYear()
          })
          .reduce((sum, o) => sum + Number(o.total), 0)
        return { month: m, value: total }
      })
      setMonthlyRevenue(revenueByMonth)

      // Orders by status
      const statusCounts = {}
      allOrders.forEach((o) => { statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1 })
      setStatusData(Object.entries(statusCounts).map(([status, value]) => ({ status, value })))

      // Top medicines by quantity ordered
      const qtyByMedicine = {}
      ;(orderItems ?? []).forEach((i) => {
        qtyByMedicine[i.medicine_name] = (qtyByMedicine[i.medicine_name] ?? 0) + i.quantity
      })
      const top = Object.entries(qtyByMedicine)
        .map(([name, qty]) => ({ name, qty }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5)
      setTopMedicines(top)

      setRecentOrders(allOrders.slice(0, 5))
      setLoading(false)
    }

    load()
    const interval = setInterval(() => load(true), 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="text-sm text-gray-500 mt-1">Welcome back. Here's what's happening at National Pharmacy today.</p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
        <StatCard icon={ShoppingCart} iconBg="bg-blue-50" iconColor="text-blue-500" value={stats.totalOrders} label="Total Orders" />
        <StatCard icon={Users} iconBg="bg-brand-50" iconColor="text-brand-600" value={stats.totalCustomers} label="Total Customers" />
        <StatCard icon={Pill} iconBg="bg-purple-50" iconColor="text-purple-500" value={stats.totalMedicines} label="Total Medicines" />
        <StatCard icon={CalendarDays} iconBg="bg-amber-50" iconColor="text-amber-500" value={stats.todayOrders} label="Today's Orders" />
        <StatCard icon={TrendingUp} iconBg="bg-brand-50" iconColor="text-brand-600" value={stats.monthOrders} label="Monthly Sales" sublabel="orders this month" />
        <StatCard icon={Wallet} iconBg="bg-red-50" iconColor="text-red-500" value={`₹${stats.totalRevenue}`} label="Total Revenue" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900">Sales Trend (Last 7 days)</h2>
          <p className="text-xs text-gray-400 mb-4">Number of orders per day</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={salesTrend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900">Monthly Revenue</h2>
          <p className="text-xs text-gray-400 mb-4">Completed orders revenue per month</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900">Orders by Status</h2>
          <p className="text-xs text-gray-400 mb-4">Distribution of all orders</p>
          {statusData.length === 0 ? (
            <p className="text-sm text-gray-400 py-10 text-center">No orders yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="status" innerRadius={55} outerRadius={80} paddingAngle={2}>
                  {statusData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
          {statusData.length > 0 && (
            <div className="flex flex-wrap gap-3 justify-center mt-2">
              {statusData.map((entry) => (
                <span key={entry.status} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[entry.status] ?? '#94a3b8' }} />
                  {entry.status.replace(/_/g, ' ')} ({entry.value})
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900">Top Medicines</h2>
          <p className="text-xs text-gray-400 mb-4">Most ordered by quantity</p>
          {topMedicines.length === 0 ? (
            <p className="text-sm text-gray-400 py-10 text-center">No sales data yet.</p>
          ) : (
            <ul className="space-y-3">
              {topMedicines.map((m, idx) => (
                <li key={m.name} className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded-full bg-brand-50 text-brand-600 text-xs font-semibold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-sm text-gray-700 flex-1 truncate">{m.name}</span>
                  <span className="text-sm font-medium text-gray-900">{m.qty} units</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5 mt-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
          </div>
          <Link to="/admin/orders" className="text-sm text-brand-600 font-medium flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-gray-400 py-10 text-center">No orders yet.</p>
        ) : (
          <div className="space-y-2">
            {recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-medium text-gray-900">{o.full_name}</p>
                  <p className="text-xs text-gray-400">{new Date(o.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">₹{o.total}</p>
                  <p className="text-xs text-gray-400 capitalize">{o.status.replace(/_/g, ' ')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}