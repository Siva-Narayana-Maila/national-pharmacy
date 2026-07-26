import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Pill, User, Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { signInWithIdentifier } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const { error } = await signInWithIdentifier({ identifier, password })

    setSubmitting(false)
    if (error) {
      setError(error.message === 'Invalid login credentials'
        ? 'Incorrect email/phone or password.'
        : error.message)
      return
    }

    const redirectTo = location.state?.from || '/'
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <span className="inline-flex h-12 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
          <Pill size={22} />
        </span>
        <h1 className="text-xl font-semibold text-gray-900">Welcome back</h1>
        <p className="text-sm text-gray-500 mt-1">Log in to your National Pharmacy account</p>
      </div>

      {location.state?.from === '/checkout' && (
        <p className="text-sm bg-brand-50 text-brand-700 rounded-lg px-3 py-2 mb-4 text-center">
          Please log in to continue to checkout.
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-gray-700 font-medium">Email or Phone Number</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <User size={16} className="text-gray-400" />
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              placeholder="you@example.com or 9876543210"
              className="flex-1 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Password</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Lock size={16} className="text-gray-400" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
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

      <p className="text-sm text-gray-500 text-center mt-6">
        Don't have an account?{' '}
        <Link to="/signup" state={location.state} className="text-brand-600 font-medium">Sign up</Link>
      </p>
    </div>
  )
}