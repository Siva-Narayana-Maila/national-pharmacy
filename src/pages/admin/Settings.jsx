import { useEffect, useState } from 'react'
import { Store, Save, Upload, User } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

export default function Settings() {
  const { profile, user } = useAuth()
  const [form, setForm] = useState({
    pharmacy_name: '', logo_url: '', phone: '', email: '', whatsapp_number: '', address: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase.from('store_settings').select('*').eq('id', 1).single()
      if (!error && data) {
        setForm({
          pharmacy_name: data.pharmacy_name ?? '',
          logo_url: data.logo_url ?? '',
          phone: data.phone ?? '',
          email: data.email ?? '',
          whatsapp_number: data.whatsapp_number ?? '',
          address: data.address ?? '',
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleLogoUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const fileExt = file.name.split('.').pop()
    const filePath = `logo-${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage.from('store-assets').upload(filePath, file, { upsert: true })
    if (uploadError) {
      setMessage('Logo upload failed: ' + uploadError.message)
      setUploading(false)
      return
    }

    const { data } = supabase.storage.from('store-assets').getPublicUrl(filePath)
    setForm((prev) => ({ ...prev, logo_url: data.publicUrl }))
    setUploading(false)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const { error } = await supabase
      .from('store_settings')
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq('id', 1)

    setSaving(false)
    setMessage(error ? 'Failed to save: ' + error.message : 'Settings saved.')
    setTimeout(() => setMessage(''), 3000)
  }

  if (loading) {
    return <div className="p-6 text-center text-gray-400">Loading…</div>
  }

  return (
    <div className="p-6 max-w-3xl mx-auto w-full">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      <p className="text-sm text-gray-500 mt-1">Manage your pharmacy information and contact details.</p>

      <form onSubmit={handleSave} className="space-y-6 mt-6">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-4">
            <Store size={16} className="text-brand-600" /> Pharmacy Identity
          </h2>

          <div className="flex items-center gap-4 mb-4">
            <div className="h-16 w-16 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              {form.logo_url ? (
                <img src={form.logo_url} alt="Pharmacy logo" className="h-full w-full object-cover" />
              ) : (
                <Store className="text-gray-300" size={24} />
              )}
            </div>
            <label className="flex items-center gap-2 border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-50">
              <Upload size={14} />
              {uploading ? 'Uploading…' : 'Choose File'}
              <input type="file" accept="image/png, image/jpeg" onChange={handleLogoUpload} className="hidden" />
            </label>
            <span className="text-xs text-gray-400">PNG or JPG, square recommended</span>
          </div>

          <div>
            <label className="text-sm text-gray-700 font-medium">Pharmacy Name</label>
            <input
              name="pharmacy_name" value={form.pharmacy_name} onChange={handleChange}
              className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Contact Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-700 font-medium">Phone</label>
              <input
                name="phone" value={form.phone} onChange={handleChange}
                placeholder="Enter phone number"
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 font-medium">Email</label>
              <input
                name="email" type="email" value={form.email} onChange={handleChange}
                placeholder="Enter contact email"
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 font-medium">WhatsApp Number</label>
              <input
                name="whatsapp_number" value={form.whatsapp_number} onChange={handleChange}
                placeholder="Enter WhatsApp number"
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
              />
              <p className="text-xs text-gray-400 mt-1">Digits only, with country code (e.g. 919876543210)</p>
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-gray-700 font-medium">Address</label>
              <input
                name="address" value={form.address} onChange={handleChange}
                placeholder="Street, City, Pincode"
                className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-400"
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-4">
            <User size={16} className="text-brand-600" /> Your Account
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Full Name</p>
              <p className="text-gray-900 font-medium mt-0.5">{profile?.full_name || '—'}</p>
            </div>
            <div>
              <p className="text-gray-400">Email</p>
              <p className="text-gray-900 font-medium mt-0.5">{user?.email}</p>
            </div>
            <div>
              <p className="text-gray-400">Role</p>
              <p className="text-gray-900 font-medium mt-0.5 capitalize">{profile?.role}</p>
            </div>
          </div>
        </div>

        {message && (
          <p className={`text-sm ${message.startsWith('Failed') ? 'text-red-500' : 'text-brand-600'}`}>{message}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-brand-500 text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-brand-600 disabled:opacity-60"
        >
          <Save size={16} /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}