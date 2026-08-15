import { useState } from 'react'
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom'
import { ShieldCheck, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function ResetPassword() {
  const { confirmPasswordReset } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email

  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!email) {
    return <Navigate to="/forgot-password" replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    const { error } = await confirmPasswordReset({ email, token: otp, newPassword: password })
    setSubmitting(false)

    if (error) {
      setError('Invalid or expired code. Please try again.')
      return
    }

    navigate('/login', { state: { passwordReset: true } })
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <span className="inline-flex h-12 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
          <ShieldCheck size={22} />
        </span>
        <h1 className="text-xl font-semibold text-gray-900">Reset your password</h1>
        <p className="text-sm text-gray-500 mt-1">
          Enter the code sent to <span className="font-medium text-gray-700">{email}</span> and choose a new password.
          <br></br>
          <br></br>
          <light>Please check your spam folder if you don't see the code.</light>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          placeholder=". . . . . ."
          className="w-full text-center text-2xl tracking-[0.5em] border border-gray-200 rounded-lg py-3 outline-none focus:border-brand-400"
        />

        <div>
          <label className="text-sm text-gray-700 font-medium">New Password</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Lock size={16} className="text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required
              placeholder="At least 6 characters"
              className="flex-1 text-sm outline-none"
            />
            <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="text-gray-400 hover:text-gray-600">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Confirm New Password</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Lock size={16} className="text-gray-400" />
            <input
              type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
              placeholder="Re-enter new password"
              className="flex-1 text-sm outline-none"
            />
            <button type="button" onClick={() => setShowConfirmPassword((s) => !s)} aria-label={showConfirmPassword ? 'Hide password' : 'Show password'} className="text-gray-400 hover:text-gray-600">
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={submitting || otp.length !== 6}
          className="w-full bg-brand-500 text-white text-sm font-medium py-3 rounded-full hover:bg-brand-600 disabled:opacity-60"
        >
          {submitting ? 'Resetting…' : 'Reset Password'}
        </button>
      </form>

      <p className="text-sm text-gray-500 text-center mt-6">
        Didn't get a code? <Link to="/forgot-password" className="text-brand-600 font-medium">Try again</Link>
      </p>
    </div>
  )
}