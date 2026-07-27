import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(userId) {
    if (!userId) { setProfile(null); return }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (!error) setProfile(data)
  }

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return
      setSession(session)
      loadProfile(session?.user?.id).finally(() => setLoading(false))
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      loadProfile(session?.user?.id)
    })
    return () => { mounted = false; listener.subscription.unsubscribe() }
  }, [])

  // Login accepts either an email or a phone number as the identifier
  async function signInWithIdentifier({ identifier, password }) {
    const isEmail = identifier.includes('@')

    if (isEmail) {
      return supabase.auth.signInWithPassword({ email: identifier, password })
    }

    const { data: resolvedEmail, error: lookupError } = await supabase.rpc('get_email_by_phone', {
      p_phone: identifier,
    })
    if (lookupError || !resolvedEmail) {
      return { error: { message: 'No account found with that phone number.' } }
    }
    return supabase.auth.signInWithPassword({ email: resolvedEmail, password })
  }

  // Step 1 of signup: creates the (unconfirmed) auth account and triggers the OTP email
  // Step 1 of signup: creates the (unconfirmed) auth account and triggers the OTP email
  async function startSignup({ fullName, email, phone, password }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone } },
    })

    if (error) return { data, error }

    // Supabase quirk: signing up with an email that's already registered and
    // confirmed returns success (no error) but an empty identities array —
    // this is the documented way to detect it.
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { data, error: { message: 'ALREADY_REGISTERED' } }
    }

    return { data, error }
  }

  // Step 2 of signup: user enters the 6-digit code from their email
  async function verifySignupOtp({ email, token }) {
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'signup' })
    return { data, error }
  }

  async function resendSignupOtp({ email }) {
    return supabase.auth.resend({ type: 'signup', email })
  }

  async function requestPasswordReset({ email }) {
    return supabase.auth.resetPasswordForEmail(email)
  }

  async function confirmPasswordReset({ email, token, newPassword }) {
    const { error: verifyError } = await supabase.auth.verifyOtp({ email, token, type: 'recovery' })
    if (verifyError) return { error: verifyError }

    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
    if (updateError) return { error: updateError }

    await supabase.auth.signOut()
    return { error: null }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  const value = {
    session, user: session?.user ?? null, profile,
    isAdmin: profile?.role === 'admin', loading,
    signInWithIdentifier, startSignup, verifySignupOtp, resendSignupOtp,
    requestPasswordReset, confirmPasswordReset, signOut,
    refreshProfile: () => loadProfile(session?.user?.id),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (ctx === undefined) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}