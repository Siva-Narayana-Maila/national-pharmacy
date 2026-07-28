import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function RequireAdmin({ children }) {
  const { session, profile, isAdmin, loading } = useAuth()

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>
  }

  if (!session) {
    return <Navigate to="/admin/login" replace />
  }

  // Session exists but the profile row hasn't finished loading yet — wait rather
  // than assuming isAdmin is false, which would incorrectly bounce a real admin out.
  if (!profile) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}