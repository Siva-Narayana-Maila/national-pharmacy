import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCcw, Download, FileSpreadsheet, Info } from 'lucide-react'
import * as XLSX from 'xlsx'
import { supabase } from '../../lib/supabaseClient'

const STATUSES = ['pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']

function formatStatus(status) {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function toISODate(d) {
  return d.toISOString().slice(0, 10)
}

export default function ExportSales() {
  const [searchParams] = useSearchParams()
  const [fromDate, setFromDate] = useState(searchParams.get('from') || '')
  const [toDate, setToDate] = useState(searchParams.get('to') || '')
  const [status, setStatus] = useState('all')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  async function loadOrders() {
    setLoading(true)
    let query = supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })

    if (fromDate) query = query.gte('created_at', `${fromDate}T00:00:00`)
    if (toDate) query = query.lte('created_at', `${toDate}T23:59:59`)
    if (status !== 'all') query = query.eq('status', status)

    const { data, error } = await query
    if (!error) setOrders(data ?? [])
    setLoading(false)
  }

  useEffect(() => { loadOrders() }, [fromDate, toDate, status])

  const stats = useMemo(() => {
    const completed = orders.filter((o) => o.status === 'delivered')
    const revenue = completed.reduce((sum, o) => sum + Number(o.total), 0)
    return { total: orders.length, completed: completed.length, revenue }
  }, [orders])

  function handleReset() {
    setFromDate('')
    setToDate('')
    setStatus('all')
  }

  function handleExport() {
    setExporting(true)

    const rows = orders.map((o) => ({
      'Order ID': o.order_number,
      'Customer Name': o.full_name,
      'Phone': o.phone,
      'Date': new Date(o.created_at).toLocaleDateString('en-IN'),
      'Medicines': o.order_items.map((i) => `${i.medicine_name} x${i.quantity}`).join(', '),
      'Quantity': o.order_items.reduce((sum, i) => sum + i.quantity, 0),
      'Total': o.total,
      'Payment Method': o.payment_method.toUpperCase(),
      'Order Status': formatStatus(o.status),
    }))

    const worksheet = XLSX.utils.json_to_sheet(rows)
    worksheet['!cols'] = [
      { wch: 12 }, { wch: 20 }, { wch: 14 }, { wch: 12 },
      { wch: 40 }, { wch: 10 }, { wch: 10 }, { wch: 14 }, { wch: 14 },
    ]

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Report')

    const filename = `Sales_Report_${toISODate(new Date())}.xlsx`
    XLSX.writeFile(workbook, filename)

    setExporting(false)
  }

  const previewRows = orders.slice(0, 8)

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <h1 className="text-2xl font-bold text-gray-900">Export Sales</h1>
      <p className="text-sm text-gray-500 mt-1">Generate a downloadable Excel (.xlsx) sales report.</p>

      <div className="bg-white border border-gray-100 rounded-xl p-5 mt-6 mb-6">
        <div className="grid sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-wide">From Date</label>
            <input
              type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
              className="block mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-wide">To Date</label>
            <input
              type="date" value={toDate} onChange={(e) => setToDate(e.target.value)}
              className="block mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-wide">Status</label>
            <select
              value={status} onChange={(e) => setStatus(e.target.value)}
              className="block mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
            >
              <option value="all">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{formatStatus(s)}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center justify-center gap-2 border border-gray-200 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Orders to Export</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Completed</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.completed}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">₹{stats.revenue}</p>
        </div>
      </div>

      <div className="bg-brand-50 border border-brand-100 rounded-xl p-5 flex items-center justify-between flex-wrap gap-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-lg bg-brand-500 flex items-center justify-center text-white">
            <FileSpreadsheet size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold text-gray-900">Ready to export</p>
            <p className="text-sm text-gray-600">
              Download {stats.total} order(s) as an Excel file with order ID, customer, items, and status.
            </p>
          </div>
        </div>
        <button
          onClick={handleExport}
          disabled={exporting || orders.length === 0}
          className="flex items-center gap-2 bg-brand-500 text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-brand-600 disabled:opacity-50"
        >
          <Download size={16} /> {exporting ? 'Preparing…' : 'Export to Excel'}
        </button>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3 mb-6">
        <Info size={16} className="text-blue-500 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700">
          The downloaded file will be named <code className="bg-white px-1.5 py-0.5 rounded text-xs">Sales_Report_{toISODate(new Date())}.xlsx</code> with
          columns: Order ID, Customer Name, Phone, Date, Medicines, Quantity, Total, Payment Method, Order Status.
        </p>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-x-auto">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Preview ({orders.length})</h2>
        </div>
        {loading ? (
          <p className="text-center text-gray-400 py-12">Loading…</p>
        ) : previewRows.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No orders match these filters.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Order ID</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Items</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {previewRows.map((o) => (
                <tr key={o.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3 font-medium text-gray-900">#{o.order_number}</td>
                  <td className="px-5 py-3 text-gray-600">{o.full_name}</td>
                  <td className="px-5 py-3 text-gray-600">{o.phone}</td>
                  <td className="px-5 py-3 text-gray-500">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                  <td className="px-5 py-3 text-gray-600">{o.order_items.length}</td>
                  <td className="px-5 py-3 text-gray-600">{formatStatus(o.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {orders.length > 8 && (
          <p className="text-xs text-gray-400 text-center py-3 border-t border-gray-50">
            Showing first 8 of {orders.length} orders — all {orders.length} will be included in the export.
          </p>
        )}
      </div>
    </div>
  )
}