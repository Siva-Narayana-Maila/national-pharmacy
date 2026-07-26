import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pill, Mail, Lock, User, Phone } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setSubmitting(true)
    const { error } = await signUp({
      email: form.email,
      password: form.password,
      fullName: form.fullName,
      phone: form.phone,
    })
    setSubmitting(false)

    if (error) {
      setError(error.message)
      return
    }

    navigate('/', { replace: true })
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <span className="inline-flex h-12 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
          <Pill size={22} />
        </span>
        <h1 className="text-xl font-semibold text-gray-900">Create your account</h1>
        <p className="text-sm text-gray-500 mt-1">Join National Pharmacy for faster checkout</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-gray-700 font-medium">Full Name</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <User size={16} className="text-gray-400" />
            <input
              name="fullName" value={form.fullName} onChange={handleChange} required
              placeholder="Your name"
              className="flex-1 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Email</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Mail size={16} className="text-gray-400" />
            <input
              name="email" type="email" value={form.email} onChange={handleChange} required
              placeholder="you@example.com"
              className="flex-1 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Phone</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Phone size={16} className="text-gray-400" />
            <input
              name="phone" value={form.phone} onChange={handleChange} required
              placeholder="Phone number"
              className="flex-1 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-700 font-medium">Password</label>
          <div className="mt-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
            <Lock size={16} className="text-gray-400" />
            <input
              name="password" type="password" value={form.password} onChange={handleChange} required
              placeholder="At least 6 characters"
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
          {submitting ? 'Creating account…' : 'Sign Up'}
        </button>
      </form>

      <p className="text-sm text-gray-500 text-center mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-600 font-medium">Log in</Link>
      </p>
    </div>
  )
}