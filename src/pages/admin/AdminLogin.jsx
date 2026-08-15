import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Mail, Lock, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabaseClient'
import { useStoreSettings } from '../../hooks/useStoreSettings'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()
  const { settings } = useStoreSettings()
  const pharmacyName = settings?.pharmacy_name || 'NATIONAL PHARMA'

  const [step, setStep] = useState('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleCredentialsSubmit(e) {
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

    await supabase.auth.signOut()

    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    })

    setSubmitting(false)
    if (otpError) {
      setError('Could not send login code: ' + otpError.message)
      return
    }

    setStep('otp')
  }

  async function handleOtpSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: otp, type: 'email' })

    setSubmitting(false)
    if (verifyError) {
      setError('Invalid or expired code. Please try again.')
      return
    }

    await refreshProfile()
    navigate('/admin/dashboard', { replace: true })
  }

  async function handleResend() {
    setError('')
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } })
    if (error) setError(error.message)
  }

  if (step === 'otp') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <span className="inline-flex h-12 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
              <ShieldCheck size={24} />
            </span>
            <h1 className="text-lg font-bold text-gray-900">Verify it's you</h1>
            <p className="text-sm text-gray-500 mt-1">
              Enter the code sent to <span className="font-medium text-gray-700">{email}</span>
            </p>
          </div>

          <form onSubmit={handleOtpSubmit} className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              placeholder=". . . . . ."
              className="w-full text-center text-2xl tracking-[0.5em] border border-gray-200 rounded-lg py-3 outline-none focus:border-brand-400"
            />

            {error && <p className="text-sm text-red-500 text-center">{error}</p>}

            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600 disabled:opacity-60"
            >
              {submitting ? 'Verifying…' : 'Verify & Log In'}
            </button>

            <button type="button" onClick={handleResend} className="w-full text-sm text-gray-500 hover:text-gray-700">
              Didn't get a code? Resend
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          {settings?.logo_url ? (
          <img src={settings.logo_url} alt={pharmacyName} className="h-10 w-auto rounded-xl object-contain mx-auto mb-3" />
        ) : (
          <span className="h-10 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
            <img src="/favicon.png" alt={pharmacyName} className="h-10 w-auto rounded-xl object-cover mx-auto mb-3" />
          </span>
        )}
          <h1 className="text-lg font-bold text-gray-900">{pharmacyName}</h1>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Admin Panel</p>
        </div>

        <form onSubmit={handleCredentialsSubmit} className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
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

          <div>
            <label className="text-sm text-gray-700 font-medium">Password</label>
            <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
              <Lock size={16} className="text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required
                placeholder="Enter password"
                className="flex-1 text-sm outline-none"
              />
              <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600 disabled:opacity-60"
          >
            {submitting ? 'Authenticating…' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  )
}