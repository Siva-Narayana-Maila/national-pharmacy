import { useEffect, useState } from 'react'
import { Search, Plus, FolderPlus, Pencil, Trash2, X, Pill, Star, Upload } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

const emptyMedicineForm = {
  id: null, name: '', brand: '', category_id: '', price: '', mrp: '', discount_percent: '',
  rx_required: false, is_featured: false, status: 'active', description: '', image_url: '',
}

function MedicineFormModal({ initial, categories, onClose, onSaved }) {
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const selectedCategoryIsMedicine = categories.find((c) => c.id === form.category_id)?.is_medicine ?? true

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError('')
    const fileExt = file.name.split('.').pop()
    const filePath = `medicine-${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage.from('medicine-images').upload(filePath, file, { upsert: true })
    if (uploadError) {
      setError('Image upload failed: ' + uploadError.message)
      setUploading(false)
      return
    }

    const { data } = supabase.storage.from('medicine-images').getPublicUrl(filePath)
    setForm((prev) => ({ ...prev, image_url: data.publicUrl }))
    setUploading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.name || !form.category_id || form.price === '') {
      setError('Name, category, and price are required.')
      return
    }

    setSaving(true)
    const payload = {
      name: form.name,
      brand: form.brand || null,
      category_id: form.category_id,
      price: Number(form.price),
      mrp: form.mrp ? Number(form.mrp) : null,
      discount_percent: form.discount_percent ? Number(form.discount_percent) : 0,
      rx_required: form.rx_required,
      is_featured: form.is_featured,
      status: form.status,
      description: form.description || null,
      image_url: form.image_url || null,
    }

    const { error: saveError } = form.id
      ? await supabase.from('medicines').update(payload).eq('id', form.id)
      : await supabase.from('medicines').insert(payload)

    setSaving(false)
    if (saveError) {
      setError(saveError.message)
      return
    }
    onSaved()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            {form.id ? 'Edit Medicine' : 'Add Medicine'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-sm text-gray-700 font-medium">Photo</label>
            <div className="mt-1 flex items-center gap-4">
              <div className="h-20 w-20 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                {form.image_url ? (
                  <img src={form.image_url} alt={form.name || 'Medicine'} className="h-full w-full object-cover" />
                ) : (
                  <Pill className="text-gray-300" size={28} />
                )}
              </div>
              <label className="flex items-center gap-2 border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-50">
                <Upload size={14} />
                {uploading ? 'Uploading…' : form.image_url ? 'Change Photo' : 'Upload Photo'}
                <input type="file" accept="image/png, image/jpeg" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-700 font-medium">Name</label>
            <input
              name="name" value={form.name} onChange={handleChange}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-700 font-medium">Brand</label>
              <input
                name="brand" value={form.brand} onChange={handleChange}
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 font-medium">Category</label>
              <select
                name="category_id" value={form.category_id} onChange={handleChange}
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
              >
                <option value="">Select…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-700 font-medium">Price (₹)</label>
              <input
                name="price" type="number" step="0.01" value={form.price} onChange={handleChange}
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 font-medium">MRP (₹, optional)</label>
              <input
                name="mrp" type="number" step="0.01" value={form.mrp} onChange={handleChange}
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
              />
            </div>
          </div>

          {selectedCategoryIsMedicine && (
            <div>
              <label className="text-sm text-gray-700 font-medium">Product Discount (%, optional)</label>
              <input
                name="discount_percent" type="number" step="0.01" min="0" max="100"
                value={form.discount_percent} onChange={handleChange}
                placeholder="e.g. 10"
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
              />
              <p className="text-xs text-gray-400 mt-1">
                Applied automatically at checkout. If the order also qualifies for a bigger order-level discount, only the difference is added — this product's discount is never reduced below what you set here.
              </p>
            </div>
          )}

          <div>
            <label className="text-sm text-gray-700 font-medium">Description</label>
            <textarea
              name="description" value={form.description} onChange={handleChange} rows={3}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
            />
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" name="rx_required" checked={form.rx_required} onChange={handleChange} />
              Prescription required
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" name="is_featured" checked={form.is_featured} onChange={handleChange} />
              Featured on storefront
            </label>
          </div>

          <div>
            <label className="text-sm text-gray-700 font-medium">Status</label>
            <select
              name="status" value={form.status} onChange={handleChange}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button" onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-full hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit" disabled={saving}
              className="flex-1 bg-brand-500 text-white text-sm font-medium py-2.5 rounded-full hover:bg-brand-600 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function CategoryModal({ onClose, onSaved }) {
  const [name, setName] = useState('')
  const [categoryType, setCategoryType] = useState('medical')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    setError('')
    const { error: saveError } = await supabase.from('categories').insert({
      name: name.trim(),
      status: 'active',
      is_medicine: categoryType === 'medical',
    })
    setSaving(false)
    if (saveError) {
      setError(saveError.message)
      return
    }
    onSaved()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Add Category</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-sm text-gray-700 font-medium">Category Name</label>
            <input
              value={name} onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400"
              placeholder="e.g. Skin Care"
            />
          </div>

          <div>
            <label className="text-sm text-gray-700 font-medium">Category Type</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCategoryType('medical')}
                className={`text-sm font-medium py-2.5 rounded-lg border ${
                  categoryType === 'medical'
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                Medical Category
              </button>
              <button
                type="button"
                onClick={() => setCategoryType('non-medical')}
                className={`text-sm font-medium py-2.5 rounded-lg border ${
                  categoryType === 'non-medical'
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                Non-Medical Category
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Medical categories are eligible for the order-level tablet discount; non-medical categories (e.g. skin care, cosmetics) are not.
            </p>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-full hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 bg-brand-500 text-white text-sm font-medium py-2.5 rounded-full hover:bg-brand-600 disabled:opacity-60">
              {saving ? 'Saving…' : 'Add Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Medicines() {
  const [medicines, setMedicines] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showMedicineModal, setShowMedicineModal] = useState(false)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [editingMedicine, setEditingMedicine] = useState(emptyMedicineForm)

  async function loadData() {
    setLoading(true)
    const [{ data: meds }, { data: cats }] = await Promise.all([
      supabase.from('medicines').select('*, categories(name, is_medicine)').order('created_at', { ascending: false }),
      supabase.from('categories').select('id, name, is_medicine').eq('status', 'active').order('name'),
    ])
    setMedicines(meds ?? [])
    setCategories(cats ?? [])
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  const filtered = medicines.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.brand?.toLowerCase().includes(search.toLowerCase())
  )

  function openAddMedicine() {
    setEditingMedicine(emptyMedicineForm)
    setShowMedicineModal(true)
  }

  function openEditMedicine(med) {
    setEditingMedicine({
      id: med.id, name: med.name, brand: med.brand ?? '', category_id: med.category_id ?? '',
      price: med.price, mrp: med.mrp ?? '', discount_percent: med.discount_percent || '',
      rx_required: med.rx_required, is_featured: med.is_featured,
      status: med.status, description: med.description ?? '', image_url: med.image_url ?? '',
    })
    setShowMedicineModal(true)
  }

  async function toggleFeatured(med) {
    await supabase.from('medicines').update({ is_featured: !med.is_featured }).eq('id', med.id)
    loadData()
  }

  async function handleDelete(med) {
    if (!confirm(`Delete "${med.name}"? This cannot be undone.`)) return
    await supabase.from('medicines').delete().eq('id', med.id)
    loadData()
  }

  return (
    <div className="p-6 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medicines</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your medicine catalogue.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center gap-2 border border-gray-200 text-gray-700 text-sm font-medium px-4 py-2.5 rounded-full hover:bg-gray-50"
          >
            <FolderPlus size={16} /> Add Category
          </button>
          <button
            onClick={openAddMedicine}
            className="flex items-center gap-2 bg-brand-500 text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-brand-600"
          >
            <Plus size={16} /> Add Medicine
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 border border-gray-200 rounded-full px-4 py-2.5 mb-4 max-w-md">
        <Search size={16} className="text-gray-400" />
        <input
          value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search medicines..."
          className="flex-1 text-sm outline-none"
        />
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-x-auto">
        {loading ? (
          <p className="text-center text-gray-400 py-16">Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-400 py-16">No medicines found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Medicine</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Featured</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((med) => (
                <tr key={med.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                        {med.image_url ? (
                          <img src={med.image_url} alt={med.name} className="h-full w-full object-cover" />
                        ) : (
                          <Pill size={16} className="text-gray-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate">{med.name}</p>
                        {med.brand && <p className="text-xs text-gray-400 truncate">{med.brand}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{med.categories?.name ?? '—'}</td>
                  <td className="px-5 py-3 text-gray-900 font-medium">
                    ₹{med.price}
                    {med.discount_percent > 0 && (
                      <span className="ml-1.5 text-xs text-brand-600 font-medium">({med.discount_percent}% off)</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggleFeatured(med)} aria-label="Toggle featured">
                      <Star
                        size={18}
                        className={med.is_featured ? 'text-amber-400' : 'text-gray-300'}
                        fill={med.is_featured ? 'currentColor' : 'none'}
                      />
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      med.status === 'active' ? 'bg-brand-50 text-brand-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {med.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <button onClick={() => openEditMedicine(med)} className="text-gray-400 hover:text-brand-600">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(med)} className="text-gray-400 hover:text-red-500">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showMedicineModal && (
        <MedicineFormModal
          initial={editingMedicine}
          categories={categories}
          onClose={() => setShowMedicineModal(false)}
          onSaved={() => { setShowMedicineModal(false); loadData() }}
        />
      )}
      {showCategoryModal && (
        <CategoryModal
          onClose={() => setShowCategoryModal(false)}
          onSaved={() => { setShowCategoryModal(false); loadData() }}
        />
      )}
    </div>
  )
}