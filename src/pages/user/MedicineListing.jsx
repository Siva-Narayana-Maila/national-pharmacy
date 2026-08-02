import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Pill, ShoppingCart, Check, AlertTriangle, ChevronLeft, ChevronRight, Heart } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import SEO from '../../components/common/SEO'

const PAGE_SIZE = 8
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
    <div className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow relative">
      <SEO
      title="All Medicines"
      description="Browse tablets, syrups, vitamins, baby care, and more at National Pharma. Genuine medicines with fast home delivery in Electronic City, Bangalore."
      path="/medicines"
      />
      <Link to={`/medicines/${medicine.id}`}>
        <div className="aspect-square bg-gray-50 flex items-center justify-center relative">
          <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
            {discount && (
              <span className="bg-brand-500 text-white text-[10px] font-medium px-2 py-1 rounded-full">
                {discount}% OFF
              </span>
            )}
            {medicine.rx_required && (
              <span className="flex items-center gap-1 bg-red-500 text-white text-[10px] font-medium px-2 py-1 rounded-full">
                <AlertTriangle size={10} /> Rx
              </span>
            )}
          </div>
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
        {medicine.categories?.name && (
          <p className="text-[10px] uppercase tracking-wide text-gray-400">{medicine.categories.name}</p>
        )}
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
        <button
          onClick={handleAddToCart}
          className={`mt-2 w-full flex items-center justify-center gap-1.5 text-sm font-medium py-2 rounded-lg transition-colors ${
            added ? 'bg-brand-50 text-brand-700' : 'bg-brand-500 text-white hover:bg-brand-600'
          }`}
        >
          {added ? (<><Check size={16} /> Added</>) : (<><ShoppingCart size={16} /> Add to Cart</>)}
        </button>
      </div>
    </div>
  )
}

export default function MedicineListing() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)

  const activeCategory = searchParams.get('category') || ''
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '')
  const searchTerm = searchInput
  const [sortBy, setSortBy] = useState('newest')
  useEffect(() => {
    async function load() {
      setLoading(true)
      const [{ data: cats }, { data: meds }] = await Promise.all([
        supabase.from('categories').select('id, name').eq('status', 'active').order('name'),
        supabase
          .from('medicines')
          .select('id, name, brand, image_url, price, mrp, discount_percent, rx_required, category_id, categories(name, is_medicine)')
          .eq('status', 'active'),
      ])
      setCategories(cats ?? [])
      setMedicines(meds ?? [])
      setLoading(false)
    }
    load()
  }, [])

  useEffect(() => {
    setPage(1)
  }, [activeCategory, searchTerm, sortBy])

  useEffect(() => {
    const next = new URLSearchParams(searchParams)
    if (searchInput) next.set('q', searchInput)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }, [searchInput])

  const filtered = useMemo(() => {
    let list = [...medicines]
    if (activeCategory) list = list.filter((m) => m.category_id === activeCategory)
    if (searchTerm) {
      const q = searchTerm.toLowerCase()
      list = list.filter((m) => m.name.toLowerCase().includes(q) || m.brand?.toLowerCase().includes(q))
    }
    if (sortBy === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name))
    if (sortBy === 'name-desc') list.sort((a, b) => b.name.localeCompare(a.name))
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price)
    return list
  }, [medicines, activeCategory, searchTerm, sortBy])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)


  function handleCategoryClick(id) {
    const next = new URLSearchParams(searchParams)
    if (id) next.set('category', id)
    else next.delete('category')
    setSearchParams(next)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">All Medicines</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {loading ? 'Loading…' : `${filtered.length} products available`}
          </p>
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border border-gray-200 rounded-full px-4 py-2 text-sm outline-none"
        >
          <option value="newest">Newest</option>
          <option value="name-asc">Name: A to Z</option>
          <option value="name-desc">Name: Z to A</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6">
        <aside className="space-y-4">
          <div className="border border-gray-100 rounded-xl p-3">
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
              <Search size={16} className="text-gray-400" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search..."
                className="flex-1 text-sm outline-none"
              />
            </div>
          </div>

          <div className="border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-semibold text-gray-900 mb-3">Categories</p>
            <div className="space-y-1">
              <button
                onClick={() => handleCategoryClick('')}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                  !activeCategory ? 'bg-brand-500 text-white font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeCategory === cat.id ? 'bg-brand-500 text-white font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div>
          {loading ? (
            <p className="text-center text-gray-400 py-16">Loading medicines…</p>
          ) : pageItems.length === 0 ? (
            <p className="text-center text-gray-400 py-16">No medicines match your filters.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {pageItems.map((med) => (
                  <MedicineCard key={med.id} medicine={med} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={`h-9 w-9 flex items-center justify-center rounded-lg text-sm ${
                        page === i + 1 ? 'bg-navy-900 text-white' : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="h-9 w-9 flex items-center justify-center rounded-lg border border-gray-200 disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}