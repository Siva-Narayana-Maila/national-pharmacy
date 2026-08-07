import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Pill, ShoppingCart, Check, AlertTriangle, Minus, Plus, ShieldCheck, Truck, Heart } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { getCategoryIcon } from '../../lib/categoryIcons'

export default function MedicineDetail() {
  const { id } = useParams()
  const { addItem } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()

  const [medicine, setMedicine] = useState(null)
  const [variants, setVariants] = useState([])
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('medicines')
        .select('*, categories(id, name, is_medicine)')
        .eq('id', id)
        .eq('status', 'active')
        .single()

      if (error || !data) {
        setError('This medicine couldn\u2019t be found.')
        setLoading(false)
        return
      }

      setMedicine(data)

      if (data.has_variants) {
        const { data: variantData } = await supabase
          .from('medicine_variants')
          .select('*')
          .eq('medicine_id', id)
          .order('sort_order')
        setVariants(variantData ?? [])
        setSelectedVariant(variantData?.[0] ?? null)
      } else {
        setVariants([])
        setSelectedVariant(null)
      }

      setLoading(false)
    }
    load()
    setQty(1)
    setAdded(false)
  }, [id])

  function handleAddToCart() {
    addItem({ ...medicine, is_medicine: medicine.categories?.is_medicine ?? true }, qty, selectedVariant)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-20 text-center text-gray-400">Loading…</div>
  }

  if (error || !medicine) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <h1 className="text-lg font-semibold text-gray-900">{error}</h1>
        <Link to="/medicines" className="inline-block mt-6 text-brand-600 font-medium">Back to Medicines →</Link>
      </div>
    )
  }

  // Displayed price/mrp/discount/image follow the selected variant when this medicine has options,
  // otherwise fall back to the medicine's own fields.
  const displayPrice = selectedVariant ? selectedVariant.price : medicine.price
  const displayMrp = selectedVariant ? selectedVariant.mrp : medicine.mrp
  const displayImage = selectedVariant?.image_url || medicine.image_url
  const discount = displayMrp && displayMrp > displayPrice
    ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
    : null
  const CategoryIcon = getCategoryIcon(medicine.categories?.name)
  const wishlisted = isWishlisted(medicine.id)
  const canAddToCart = !medicine.has_variants || !!selectedVariant

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <nav className="text-sm text-gray-400 mb-6">
        <Link to="/medicines" className="hover:text-gray-600">Medicines</Link>
        {medicine.categories?.name && (
          <>
            {' / '}
            <Link to={`/medicines?category=${medicine.categories.id}`} className="hover:text-gray-600">
              {medicine.categories.name}
            </Link>
          </>
        )}
        {' / '}
        <span className="text-gray-600">{medicine.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-gray-50 rounded-2xl flex items-center justify-center relative overflow-hidden">
          {discount && (
            <span className="absolute top-3 left-3 bg-brand-500 text-white text-xs font-medium px-2.5 py-1 rounded-full">
              {discount}% OFF
            </span>
          )}
          {medicine.rx_required && (
            <span className="absolute top-3 right-3 flex items-center gap-1 bg-red-500 text-white text-xs font-medium px-2.5 py-1 rounded-full">
              <AlertTriangle size={12} /> Prescription Required
            </span>
          )}
          <button
            onClick={() => toggleWishlist(medicine)}
            className={`absolute right-3 h-10 w-10 rounded-full bg-white shadow flex items-center justify-center ${medicine.rx_required ? 'top-14' : 'top-3'}`}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart size={18} className={wishlisted ? 'text-red-500' : 'text-gray-400'} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
          {displayImage ? (
            <img src={displayImage} alt={medicine.name} className="w-full h-full object-cover transition-opacity" />
          ) : (
            <Pill className="text-gray-300" size={80} />
          )}
        </div>

        <div>
          {medicine.categories?.name && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full">
              <CategoryIcon size={12} /> {medicine.categories.name}
            </span>
          )}

          <h1 className="text-2xl font-semibold text-gray-900 mt-3">{medicine.name}</h1>
          {medicine.brand && <p className="text-sm text-gray-400 mt-1">{medicine.brand}</p>}

          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-2xl font-semibold text-gray-900">₹{displayPrice}</span>
            {displayMrp && displayMrp > displayPrice && (
              <span className="text-sm text-gray-400 line-through">₹{displayMrp}</span>
            )}
          </div>

          {medicine.has_variants && (
            <div className="mt-5">
              <p className="text-sm font-medium text-gray-700 mb-2">Choose an option</p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      selectedVariant?.id === v.id
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'border-gray-200 text-gray-700 hover:border-brand-300'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="text-sm text-gray-600 mt-5 leading-relaxed">
            {medicine.description?.trim()
              ? medicine.description
              : `${medicine.name} is available at National Pharma, sourced from licensed manufacturers with full batch traceability. For dosage and usage guidance, please consult your pharmacist or physician.`}
          </p>

          {medicine.rx_required && (
            <p className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2.5 mt-4">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              This medicine requires a valid prescription. Our pharmacist will verify it before dispatch.
            </p>
          )}

          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center gap-2 border border-gray-200 rounded-full px-1 py-1">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-50 text-gray-600"
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-sm font-medium">{qty}</span>
              <button
                onClick={() => setQty((q) => q + 1)}
                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-50 text-gray-600"
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!canAddToCart}
              className={`flex-1 flex items-center justify-center gap-2 text-sm font-medium py-3 rounded-full transition-colors disabled:opacity-50 ${
                added ? 'bg-brand-50 text-brand-700' : 'bg-brand-500 text-white hover:bg-brand-600'
              }`}
            >
              {added ? (<><Check size={16} /> Added to Cart</>) : (<><ShoppingCart size={16} /> Add to Cart</>)}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6 text-xs text-gray-500">
            <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-brand-500" /> 100% genuine</span>
            <span className="flex items-center gap-2"><Truck size={14} className="text-brand-500" /> Cash on Delivery</span>
          </div>
        </div>
      </div>
    </div>
  )
}