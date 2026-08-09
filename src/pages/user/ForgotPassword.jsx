import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pill, Mail } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useStoreSettings } from '../../hooks/useStoreSettings'

export default function ForgotPassword() {
  const { requestPasswordReset } = useAuth()
  const { settings } = useStoreSettings()
  const pharmacyName = settings?.pharmacy_name || 'NATIONAL PHARMA'
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const { error } = await requestPasswordReset({ email })

    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }

    navigate('/reset-password', { state: { email } })
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="text-center mb-8">
        {settings?.logo_url ? (
          <img src={settings.logo_url} alt={pharmacyName} className="h-14 w-auto max-w-[180px] object-contain mx-auto mb-3" />
        ) : (
          <span className="text-center mb-8">
            <img src="/favicon.png" alt={pharmacyName} className="h-14 w-auto max-w-[180px] object-contain mx-auto mb-3" />
          </span>
        )}
        <h1 className="text-xl font-semibold text-gray-900">Forgot your password?</h1>
        <p className="text-sm text-gray-500 mt-1">Enter your email and we'll send you a reset code.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-gray-700 font-medium">Email</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Mail size={16} className="text-gray-400" />
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              placeholder="Enter your email"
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
          {submitting ? 'Sending code…' : 'Send Reset Code'}
        </button>
      </form>

      <p className="text-sm text-gray-500 text-center mt-6">
        Remembered it? <Link to="/login" className="text-brand-600 font-medium">Log in</Link>
      </p>
    </div>
  )
}