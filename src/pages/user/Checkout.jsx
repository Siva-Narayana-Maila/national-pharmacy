import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Truck, ShieldCheck, BadgePercent } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabaseClient'
import { calculateOrderDiscount } from '../../lib/pricing'

const DELIVERY_FEE = 0

export default function Checkout() {
  const { items, clearCart } = useCart()
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) navigate('/login', { state: { from: '/checkout' } })
  }, [user])

  const [form, setForm] = useState({
    fullName: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    email: profile?.email ?? user?.email ?? '',
    pincode: '',
    address: '',
    city: '',
    state: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-lg font-semibold text-gray-900">Your cart is empty</h1>
        <p className="text-sm text-gray-500 mt-1">Add a few medicines before checking out.</p>
        <Link
          to="/medicines"
          className="inline-block mt-6 bg-brand-500 text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-brand-600"
        >
          Browse Medicines
        </Link>
      </div>
    )
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handlePlaceOrder(e) {
    e.preventDefault()
    setError('')

    if (!form.fullName || !form.phone || !form.address || !form.city || !form.state || !form.pincode) {
      setError('Please fill in all delivery details.')
      return
    }

    setSubmitting(true)
    try {
      const medicineIds = [...new Set(items.map((i) => i.medicineId || i.id))]
      const variantIds = items.filter((i) => i.variantId).map((i) => i.variantId)

      const [{ data: meds, error: medsError }, { data: variantRows }] = await Promise.all([
        supabase.from('medicines').select('id, name, price, discount_percent, categories(is_medicine)').in('id', medicineIds),
        variantIds.length
          ? supabase.from('medicine_variants').select('*').in('id', variantIds)
          : Promise.resolve({ data: [] }),
      ])

      if (medsError) throw medsError

      const medMap = Object.fromEntries((meds ?? []).map((m) => [m.id, m]))
      const variantMap = Object.fromEntries((variantRows ?? []).map((v) => [v.id, v]))

      const pricedItems = items.map((item) => {
        const med = medMap[item.medicineId || item.id]
        const variant = item.variantId ? variantMap[item.variantId] : null
        return {
          id: item.id,
          name: item.name,
          medicineId: item.medicineId || item.id,
          variantId: item.variantId || null,
          variantLabel: item.variantLabel || null,
          quantity: item.quantity,
          price: variant ? variant.price : (med?.price ?? 0),
          discount_percent: variant ? (variant.discount_percent ?? 0) : (med?.discount_percent ?? 0),
          is_medicine: med?.categories?.is_medicine ?? true,
        }
      })

      const orderItems = pricedItems.map((item) => ({
        medicine_id: item.medicineId,
        variant_id: item.variantId,
        variant_label: item.variantLabel,
        medicine_name: item.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: roundMoney(item.price * item.quantity),
      }))

      const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0)
      const { totalDiscount: discountAmount } = calculateOrderDiscount(pricedItems)
      const discountedSubtotal = subtotal - discountAmount
      const deliveryFee =  DELIVERY_FEE
      const total = discountedSubtotal + deliveryFee

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_id: user?.id ?? null,
          full_name: form.fullName,
          phone: form.phone,
          email: form.email || null,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          payment_method: 'cod',
          subtotal,
          discount_amount: discountAmount,
          delivery_fee: deliveryFee,
          total,
          status: 'pending',
        })
        .select()
        .single()

      if (orderError) throw orderError

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems.map((i) => ({ ...i, order_id: order.id })))

      if (itemsError) throw itemsError

      clearCart()
      navigate(`/order-confirmation/${order.id}`)
    } catch (err) {
      console.error(err)
      setError('Something went wrong placing your order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/cart" className="text-sm text-gray-500 hover:text-gray-700">← Back to cart</Link>
      <h1 className="text-xl font-semibold text-gray-900 mt-2 mb-6">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="space-y-6">
        <div className="border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Delivery Details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              name="fullName" value={form.fullName} onChange={handleChange}
              placeholder="Full Name"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
            <input
              name="phone" value={form.phone} onChange={handleChange}
              placeholder="Phone Number"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
            <input
              name="email" value={form.email} onChange={handleChange} type="email"
              placeholder="Email"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
            <input
              name="pincode" value={form.pincode} onChange={handleChange}
              placeholder="Pincode"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
            <input
              name="address" value={form.address} onChange={handleChange}
              placeholder="House no, Street, Area"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400 sm:col-span-2"
            />
            <input
              name="city" value={form.city} onChange={handleChange}
              placeholder="City"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
            <input
              name="state" value={form.state} onChange={handleChange}
              placeholder="State"
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
          </div>
        </div>

        <div className="border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Payment Method</h2>
          <div className="flex items-center gap-3 border border-brand-300 bg-brand-50 rounded-xl px-4 py-3">
            <Truck size={18} className="text-brand-600" />
            <div>
              <p className="text-sm font-medium text-gray-900">Cash on Delivery</p>
              <p className="text-xs text-gray-500">Pay when your order arrives</p>
            </div>
          </div>
        </div>

        <div className="border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Order Summary</h2>

          {(() => {
            const rawSubtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
            // Note: this preview uses cart-cached eligibility/discount for a fast UI estimate.
            // The actual order total is recalculated from live DB data on submit above.
            const { orderRate, totalDiscount: discountAmount } = calculateOrderDiscount(items)
            const discountedSubtotal = rawSubtotal - discountAmount
            const deliveryFee =  DELIVERY_FEE
            const total = discountedSubtotal + deliveryFee

            return (
              <>
                {discountAmount > 0 && (
                  <div className="flex items-center gap-2 bg-brand-50 text-brand-700 text-xs font-medium px-3 py-2 rounded-lg mb-3">
                    <BadgePercent size={14} />
                    {Math.round(orderRate * 100)}% discount applied on eligible items
                  </div>
                )}

                <ul className="space-y-1.5">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between text-sm text-gray-600">
                      <span className="truncate pr-2">{item.name} × {item.quantity}</span>
                      <span className="shrink-0 text-gray-900 font-medium">₹{item.price * item.quantity}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-gray-100 mt-3 pt-3 space-y-1.5">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{rawSubtotal}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-brand-600">
                      <span>Discount</span>
                      <span>−₹{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Delivery</span>
                    <span>{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-gray-900 pt-1">
                    <span>Total</span>
                    <span>₹{total}</span>
                  </div>
                </div>
              </>
            )
          })()}
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600 disabled:opacity-60"
        >
          {submitting ? 'Placing order…' : 'Place Order'}
        </button>
      </form>
    </div>
  )
}