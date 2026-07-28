import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, Pill, MapPin, Phone, Truck } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const [{ data: orderData, error: orderError }, { data: itemsData }] = await Promise.all([
        supabase.from('orders').select('*').eq('id', orderId).single(),
        supabase.from('order_items').select('*').eq('order_id', orderId),
      ])

      if (orderError || !orderData) {
        setError('We couldn\u2019t find that order.')
      } else {
        setOrder(orderData)
        setItems(itemsData ?? [])
      }
      setLoading(false)
    }
    load()
  }, [orderId])

  if (loading) {
    return <div className="max-w-2xl mx-auto px-4 py-20 text-center text-gray-400">Loading order…</div>
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-lg font-semibold text-gray-900">{error}</h1>
        <Link to="/" className="inline-block mt-6 text-brand-600 font-medium">Back to home →</Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-14">
      <div className="text-center mb-8">
        <span className="inline-flex h-16 w-16 rounded-full bg-brand-50 items-center justify-center text-brand-600 mb-4">
          <CheckCircle2 size={32} />
        </span>
        <h1 className="text-2xl font-semibold text-gray-900">Order Placed!</h1>
        <p className="text-sm text-gray-500 mt-1">
          Order <span className="font-medium text-gray-700">#{order.order_number}</span> has been confirmed.
        </p>
      </div>

      <div className="border border-gray-100 rounded-xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Items</h2>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-gray-600">
                <Pill size={14} className="text-gray-300" />
                {item.medicine_name} × {item.quantity}
              </span>
              <span className="text-gray-900 font-medium">₹{item.subtotal}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-gray-100 mt-3 pt-3 space-y-1.5">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <span>₹{order.subtotal}</span>
          </div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-sm text-brand-600">
              <span>Discount</span>
              <span>−₹{order.discount_amount}</span>
            </div>
          )}
          <div className="flex justify-between text-sm text-gray-600">
            <span>Delivery</span>
            <span>{order.delivery_fee === 0 ? 'Free' : `₹${order.delivery_fee}`}</span>
          </div>
          <div className="flex justify-between text-base font-semibold text-gray-900 pt-1">
            <span>Total</span>
            <span>₹{order.total}</span>
          </div>
        </div>
      </div>

      <div className="border border-gray-100 rounded-xl p-5 mb-4 space-y-3">
        <h2 className="text-sm font-semibold text-gray-900">Delivery Details</h2>
        <p className="flex items-start gap-2 text-sm text-gray-600">
          <MapPin size={16} className="text-gray-400 mt-0.5 shrink-0" />
          {order.address}, {order.city}, {order.state} — {order.pincode}
        </p>
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <Phone size={16} className="text-gray-400 shrink-0" />
          {order.phone}
        </p>
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <Truck size={16} className="text-gray-400 shrink-0" />
          Cash on Delivery
        </p>
      </div>

      <div className="flex gap-3">
        <Link
          to="/medicines"
          className="flex-1 text-center border border-gray-200 text-gray-700 text-sm font-medium py-3 rounded-full hover:bg-gray-50"
        >
          Continue Shopping
        </Link>
        <Link
          to="/account"
          className="flex-1 text-center bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600"
        >
          View My Orders
        </Link>
      </div>
    </div>
  )
}