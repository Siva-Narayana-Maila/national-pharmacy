import { useNavigate } from 'react-router-dom'
import { LogOut, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Account() {
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/')
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <span className="inline-flex h-12 w-12 rounded-xl bg-brand-500 items-center justify-center text-white mb-3">
          <User size={22} />
        </span>
        <h1 className="text-xl font-semibold text-gray-900">{profile?.full_name || 'Your Account'}</h1>
        <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
      </div>

      <div className="border border-gray-100 rounded-xl divide-y divide-gray-100">
        <div className="px-4 py-3 flex justify-between text-sm">
          <span className="text-gray-500">Phone</span>
          <span className="text-gray-900">{profile?.phone || '—'}</span>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 mt-6 border border-red-200 text-red-500 text-sm font-medium py-3 rounded-full hover:bg-red-50"
      >
        <LogOut size={16} /> Log Out
      </button>
    </div>
  )
}