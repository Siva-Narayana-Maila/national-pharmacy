import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Mail, Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabaseClient'
import { useStoreSettings } from '../../hooks/useStoreSettings'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()
  const { settings } = useStoreSettings()
  const pharmacyName = settings?.pharmacy_name || 'NATIONAL PHARMA'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError) {
      setSubmitting(false)
      setError('Incorrect email or password.')
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    if (profile?.role !== 'admin') {
      await supabase.auth.signOut()
      setSubmitting(false)
      setError('This account does not have admin access.')
      return
    }

    await refreshProfile()
    setSubmitting(false)
    navigate('/admin/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt={pharmacyName} className="h-12 w-12 rounded-xl object-cover mx-auto mb-3" />
          ) : (
            <span className="inline-flex h-12 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
              <Plus size={24} strokeWidth={3} />
            </span>
          )}
          <h1 className="text-lg font-bold text-gray-900">{pharmacyName}</h1>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Admin Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-sm text-gray-700 font-medium">Email</label>
            <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
              <Mail size={16} className="text-gray-400" />
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                placeholder="Enter email"
                className="flex-1 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-700 font-medium">Password</label>
            <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
              <Lock size={16} className="text-gray-400" />
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                placeholder="Enter password"
                className="flex-1 text-sm outline-none"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600 disabled:opacity-60"
          >
            {submitting ? 'Logging in…' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  )
}