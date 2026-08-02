import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { getCategoryIcon } from '../../lib/categoryIcons'
import SEO from '../../components/common/SEO'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, description')
        .eq('status', 'active')
        .order('name')

      if (!error) setCategories(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <SEO
      title="Medicine Categories"
      description="Explore medicine categories at National Pharma — Tablets, Syrups, Diabetes care, Heart care, Vitamins, Baby care, and more."
      path="/categories"
      />
      <h1 className="text-xl font-semibold text-gray-900">Medicine Categories</h1>
      <p className="text-sm text-gray-500 mt-1">
        {loading ? 'Loading…' : `${categories.length} categories`}
      </p>

      {loading ? (
        <p className="text-center text-gray-400 py-16">Loading categories…</p>
      ) : categories.length === 0 ? (
        <p className="text-center text-gray-400 py-16">
          No categories yet — add some from the admin panel.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-8">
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
    </div>
  )
}