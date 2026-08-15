import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Truck, Clock, ShoppingCart, Check, Pill, Search, Package, MapPin, Star, Quote, Heart } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useCart } from '../../context/CartContext'
import { getCategoryIcon } from '../../lib/categoryIcons'
import { useWishlist } from '../../context/WishlistContext'
import SearchAutocomplete from '../../components/common/SearchAutocomplete'
import HeroSlideshow from '../../components/common/HeroSlideshow'
import heroImage1 from '../../assets/hero/hero-1.jpg'
import heroImage2 from '../../assets/hero/hero-2.jpg'
import SEO from '../../components/common/SEO'

const HERO_IMAGES = [heroImage1, heroImage2]

const steps = [
  { icon: Package, step: 'Step 01', title: 'Order Placed', desc: 'Instant confirmation & pharmacist review' },
  { icon: Clock, step: 'Step 02', title: 'Packed & Verified', desc: 'Quality check within 2 hours' },
  { icon: MapPin, step: 'Step 03', title: 'Out for Delivery', desc: 'On its way to you' },
  { icon: Truck, step: 'Step 04', title: 'Delivered Safely', desc: 'Temperature-controlled, tamper-proof' },
]

function MedicineCard({ medicine }) {
  const { addItem } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const [added, setAdded] = useState(false)
  const wishlisted = isWishlisted(medicine.id)

  function handleAddToCart(e) {
    e.preventDefault()
    e.stopPropagation()
    addItem({ ...medicine, is_medicine: medicine.categories?.is_medicine ?? true })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  function handleToggleWishlist(e) {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(medicine)
  }

  const discount = medicine.mrp && medicine.mrp > medicine.price
    ? Math.round(((medicine.mrp - medicine.price) / medicine.mrp) * 100)
    : null

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow group">
      <SEO
        title="Home"
        description="National Pharma — your trusted neighbourhood pharmacy in Electronic City, Bangalore. Genuine medicines, home delivery, Cash on Delivery."
        path="/"
      />
      <Link to={`/medicines/${medicine.id}`}>
        <div className="aspect-square bg-gray-50 flex items-center justify-center relative">
          {discount && (
            <span className="absolute top-2 left-2 bg-brand-500 text-white text-[10px] font-medium px-2 py-1 rounded-full">
              {discount}% OFF
            </span>
          )}
          <button
            onClick={handleToggleWishlist}
            className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white shadow flex items-center justify-center"
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart size={14} className={wishlisted ? 'text-red-500' : 'text-gray-400'} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
          {medicine.image_url ? (
            <img src={medicine.image_url} alt={medicine.name} className="w-full h-full object-cover" />
          ) : (
            <Pill className="text-gray-300" size={40} />
          )}
        </div>
      </Link>
      <div className="p-3">
        <Link to={`/medicines/${medicine.id}`}>
          <p className="text-sm font-medium text-gray-900 line-clamp-2">{medicine.name}</p>
          {medicine.brand && <p className="text-xs text-gray-400 mt-0.5">{medicine.brand}</p>}
        </Link>
        <div className="flex items-center gap-1.5 mt-1.5">
          <span className="text-sm font-semibold text-gray-900">₹{medicine.price}</span>
          {medicine.mrp && medicine.mrp > medicine.price && (
            <span className="text-xs text-gray-400 line-through">₹{medicine.mrp}</span>
          )}
        </div>
        {medicine.has_variants ? (
          <Link
            to={`/medicines/${medicine.id}`}
            className="mt-2 w-full flex items-center justify-center gap-1.5 text-sm font-medium py-2 rounded-lg bg-navy-900 text-white hover:bg-navy-800"
          >
            View Options
          </Link>
        ) : (
          <button
            onClick={handleAddToCart}
            className={`mt-2 w-full flex items-center justify-center gap-1.5 text-sm font-medium py-2 rounded-lg transition-colors ${
              added ? 'bg-brand-50 text-brand-700' : 'bg-brand-500 text-white hover:bg-brand-600'
            }`}
          >
            {added ? (<><Check size={16} /> Added</>) : (<><ShoppingCart size={16} /> Add to Cart</>)}
          </button>
        )}
      </div>
    </div>
  )
}

export default function Home() {
  const [categories, setCategories] = useState([])
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: cats }, { data: meds }] = await Promise.all([
        supabase.from('categories').select('id, name').eq('status', 'active').order('name'),
        supabase
          .from('medicines')
          .select('id, name, brand, image_url, price, mrp, discount_percent, has_variants, categories(is_medicine)')
          .eq('status', 'active')
          .eq('is_featured', true)
          .order('created_at', { ascending: false })
          .limit(8),
      ])
      setCategories(cats ?? [])
      setMedicines(meds ?? [])
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div>
      <section className="relative text-white overflow-hidden">
        <HeroSlideshow images={HERO_IMAGES} />
        <div className="relative z-10 max-w-7xl mx-auto px-4 py-16 sm:py-24">
          <span className="inline-block text-xs font-medium bg-brand-500/20 text-brand-300 px-3 py-1 rounded-full mb-4">
            Licensed &amp; Verified Pharmacy
          </span>
          <h1 className="text-3xl sm:text-5xl font-semibold max-w-xl leading-tight">
            Your Trusted Online Pharmacy
          </h1>
          <p className="text-gray-300 mt-4 max-w-lg">
            Genuine medicines delivered safely to your doorstep — with clinical precision and human care.
          </p>
          <div className="bg-white rounded-full p-1.5 max-w-lg mt-6">
            <SearchAutocomplete
              placeholder="Search for medicines, health products..."
              inputClassName="flex-1 text-sm text-gray-900 outline-none py-1.5 w-full"
              showButton
            />
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link to="/medicines" className="bg-white text-navy-900 px-5 py-2.5 rounded-full text-sm font-medium">
              Shop Now →
            </Link>
            <Link to="/categories" className="border border-white/30 px-5 py-2.5 rounded-full text-sm font-medium">
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap gap-6 text-sm text-gray-500">
          <span className="flex items-center gap-2"><Truck size={16} /> Free delivery </span>
          <span className="flex items-center gap-2"><ShieldCheck size={16} /> 100% genuine</span>
          <span className="flex items-center gap-2"><Clock size={16} /> 24×7 availability</span>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-14">
        <p className="text-xs font-medium text-brand-600 uppercase tracking-wide text-center">Browse by need</p>
        <h2 className="text-2xl font-semibold text-center mt-1">Medicine Categories</h2>
        <p className="text-gray-500 text-sm text-center mt-2 max-w-md mx-auto">
          Find precisely what you need across our clinically organized aisles.
        </p>

        {loading ? (
          <p className="text-center text-gray-400 mt-10">Loading categories…</p>
        ) : categories.length === 0 ? (
          <p className="text-center text-gray-400 mt-10">No categories yet — add some from the admin panel.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-10">
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.name)
              return (
                <Link
                  key={cat.id}
                  to={`/medicines?category=${cat.id}`}
                  className="flex flex-col items-center gap-2 border border-gray-100 rounded-xl py-6 hover:border-brand-300 hover:bg-brand-50 transition-colors"
                >
                  <span className="h-10 w-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                    <Icon size={18} />
                  </span>
                  <span className="text-sm text-gray-700">{cat.name}</span>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 py-14 border-t border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-medium text-brand-600 uppercase tracking-wide">Curated for you</p>
            <h2 className="text-2xl font-semibold mt-1">Featured Medicines</h2>
          </div>
          <Link to="/medicines" className="text-brand-600 text-sm font-medium">View all →</Link>
        </div>

        {loading ? (
          <p className="text-center text-gray-400 py-10">Loading medicines…</p>
        ) : medicines.length === 0 ? (
          <p className="text-center text-gray-400 py-10">
            No medicines yet — add some from the admin panel and they'll show up here.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {medicines.map((med) => (
              <MedicineCard key={med.id} medicine={med} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="border border-gray-100 rounded-2xl p-8 sm:p-12">
          <p className="text-xs font-medium text-brand-600 uppercase tracking-wide text-center">How it works</p>
          <h2 className="text-2xl font-semibold text-center mt-1 mb-10">Safe Delivery, Every Step</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 relative">
            {steps.map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center gap-2">
                <span className="h-12 w-12 rounded-xl bg-navy-900 text-white flex items-center justify-center">
                  <Icon size={20} />
                </span>
                <p className="text-[11px] uppercase tracking-wide text-gray-400 mt-1">{step}</p>
                <p className="text-sm font-semibold text-gray-900">{title}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
    </div>
  )
}