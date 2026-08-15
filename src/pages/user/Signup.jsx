import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Pill, Mail, Lock, User, Phone, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useStoreSettings } from '../../hooks/useStoreSettings'

export default function Signup() {
  const { startSignup, verifySignupOtp, resendSignupOtp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { settings } = useStoreSettings()
  const pharmacyName = settings?.pharmacy_name || 'NATIONAL PHARMA'
  const [step, setStep] = useState('details') // 'details' | 'otp'
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleDetailsSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    const { error } = await startSignup(form)
    setSubmitting(false)

    if (error?.message === 'ALREADY_REGISTERED') {
      setError('You\u2019re already registered. Please log in with your credentials instead.')
      return
    }
    if (error) {
      setError(error.message)
      return
    }

    setStep('otp')
  }

  async function handleOtpSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const { error } = await verifySignupOtp({ email: form.email, token: otp })

    setSubmitting(false)
    if (error) {
      setError('Invalid or expired code. Please try again.')
      return
    }

    const redirectTo = location.state?.from || '/'
    navigate(redirectTo, { replace: true })
  }

  async function handleResend() {
    setError('')
    setInfo('')
    const { error } = await resendSignupOtp({ email: form.email })
    if (error) setError(error.message)
    else setInfo('A new code has been sent to your email.')
  }

  if (step === 'otp') {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <span className="inline-flex h-12 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
            <ShieldCheck size={22} />
          </span>
          <h1 className="text-xl font-semibold text-gray-900">Verify your email</h1>
          <p className="text-sm text-gray-500 mt-1">
            Enter the 6-digit code we sent to <span className="font-medium text-gray-700">{form.email}</span>
            <br></br>
            <br></br>
            <light>Please check your spam folder if you don't see the code.</light>
          </p>
        </div>

        <form onSubmit={handleOtpSubmit} className="space-y-4">
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            placeholder="Enter OTP code"
            className="w-full text-center text-2xl tracking-[0.5em] border border-gray-200 rounded-lg py-3 outline-none focus:border-brand-400"
          />

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}
          {info && <p className="text-sm text-brand-600 text-center">{info}</p>}

          <button
            type="submit"
            disabled={submitting || otp.length !== 6}
            className="w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600 disabled:opacity-60"
          >
            {submitting ? 'Verifying…' : 'Verify & Create Account'}
          </button>

          <button type="button" onClick={handleResend} className="w-full text-sm text-gray-500 hover:text-gray-700">
            Didn't get a code? Resend
          </button>
        </form>
      </div>
    )
  }

  return (
    
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="text-center mb-8">
        {settings?.logo_url ? (
          <img src={settings.logo_url} alt={pharmacyName} className="h-10 w-auto rounded-xl object-cover mx-auto mb-3" />
        ) : (
          <span className="h-10 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
            <img src="/favicon.png" alt={pharmacyName} className="h-10 w-auto rounded-xl object-cover mx-auto mb-3" />
          </span>
        )}
        <h1 className="text-xl font-semibold text-gray-900">Create your account</h1>
        <p className="text-sm text-gray-500 mt-1">Join {pharmacyName} for faster checkout</p>
      </div>

      <form onSubmit={handleDetailsSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-gray-700 font-medium">Full Name</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <User size={16} className="text-gray-400" />
            <input name="fullName" value={form.fullName} onChange={handleChange} required
              placeholder="Your name" className="flex-1 text-sm outline-none" />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Email</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Mail size={16} className="text-gray-400" />
            <input name="email" type="email" value={form.email} onChange={handleChange} required
              placeholder="Enter your email" className="flex-1 text-sm outline-none" />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Phone</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Phone size={16} className="text-gray-400" />
            <input name="phone" value={form.phone} onChange={handleChange} required
              placeholder="Enter your phone number" className="flex-1 text-sm outline-none" />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Password</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Lock size={16} className="text-gray-400" />
            <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} required
              placeholder="At least 6 characters" className="flex-1 text-sm outline-none" />
            <button
              type="button" onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Confirm Password</label>
          <div className={`mt-1 flex items-center gap-2 border rounded-lg px-3 py-2.5 ${
            form.confirmPassword && form.confirmPassword !== form.password
              ? 'border-red-300' : 'border-gray-200'
          }`}>
            <Lock size={16} className="text-gray-400" />
            <input name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={handleChange} required
              placeholder="Re-enter your password" className="flex-1 text-sm outline-none" />
            <button
              type="button" onClick={() => setShowConfirmPassword((s) => !s)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              className="text-gray-400 hover:text-gray-600"
            >
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {form.confirmPassword && form.confirmPassword !== form.password && (
            <p className="text-xs text-red-500 mt-1">Passwords do not match.</p>
          )}
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        {error && (
          <p className="text-sm text-red-500">
            {error}
            {error.includes('already registered') && (
              <>
                {' '}
                <Link to="/login" state={location.state} className="underline font-medium">
                  Log in →
                </Link>
              </>
            )}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600 disabled:opacity-60"
        >
          {submitting ? 'Sending code…' : 'Continue'}
        </button>
      </form>

      <p className="text-sm text-gray-500 text-center mt-6">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="text-brand-600 font-medium">Log in</Link>
      </p>
    </div>
  )
}