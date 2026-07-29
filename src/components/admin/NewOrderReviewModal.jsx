import { useEffect, useState } from 'react'
import { X, Package, MapPin, Phone, Mail, Check, XCircle, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

export default function NewOrderReviewModal({ orderId, onClose }) {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [confirmingCancel, setConfirmingCancel] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', orderId)
        .single()
      if (!error) setOrder(data)
      setLoading(false)
    }
    if (orderId) load()
  }, [orderId])

  async function updateStatus(newStatus) {
    setUpdating(true)
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId)
    setUpdating(false)
    onClose()
  }

  if (!orderId) return null

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">New Order Review</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>

        {loading || !order ? (
          <p className="text-center text-gray-400 py-16">Loading…</p>
        ) : (
          <>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">Order #{order.order_number}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(order.created_at).toLocaleString('en-IN')}
                </p>
              </div>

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

            {confirmingCancel ? (
              <div className="border-t border-gray-100 p-5 space-y-3">
                <p className="text-sm text-gray-700 font-medium">
                  Are you sure you want to cancel this order?
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setConfirmingCancel(false)}
                    className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-full hover:bg-gray-50"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={() => updateStatus('cancelled')}
                    disabled={updating}
                    className="flex-1 bg-red-500 text-white text-sm font-medium py-2.5 rounded-full hover:bg-red-600 disabled:opacity-60"
                  >
                    {updating ? 'Cancelling…' : 'Yes, Cancel Order'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-t border-gray-100 p-5 space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => updateStatus('confirmed')}
                    disabled={updating}
                    className="flex flex-col items-center justify-center gap-1 bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600 disabled:opacity-60"
                  >
                    <Check size={16} /> Confirm
                  </button>
                  <button
                    onClick={() => setConfirmingCancel(true)}
                    disabled={updating}
                    className="flex flex-col items-center justify-center gap-1 bg-red-500 text-white text-sm font-medium py-3 rounded-full hover:bg-red-600 disabled:opacity-60"
                  >
                    <XCircle size={16} /> Cancel
                  </button>
                  <button
                    onClick={onClose}
                    disabled={updating}
                    className="flex flex-col items-center justify-center gap-1 bg-amber-400 text-white text-sm font-medium py-3 rounded-full hover:bg-amber-500 disabled:opacity-60"
                  >
                    <Clock size={16} /> Later
                  </button>
                </div>
                <p className="text-xs text-gray-400 text-center">
                  Clicking "Update Later" keeps this order in <span className="font-medium text-gray-500">Pending</span> status until you decide.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}