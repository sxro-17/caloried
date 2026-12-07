import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../supabaseClient'
import { AuthContext, type AuthContextValue } from './AuthContext'
import { authErrorCode, authErrorMessage } from './authErrors'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setLoading(false)
    }).catch(() => {
      if (mounted) setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
    })
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user: session?.user ?? null,
    loading,
    async signIn(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      return { error: authErrorMessage('sign in', error), errorCode: authErrorCode(error) }
    },
    async signUp(email, password) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/dashboard` } })
      return { error: authErrorMessage('sign up', error), confirmationRequired: !error && !data.session }
    },
    async resendVerification(email) {
      const { error } = await supabase.auth.resend({ type: 'signup', email })
      return { error: authErrorMessage('verification resend', error) }
    },
    async signOut() {
      const { error } = await supabase.auth.signOut()
      return { error: authErrorMessage('sign out', error) }
    },
    async resetPassword(email) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/update-password` })
      return { error: authErrorMessage('password reset', error) }
    },
    async updatePassword(password) {
      const { error } = await supabase.auth.updateUser({ password })
      return { error: authErrorMessage('password update', error) }
    },
  }), [loading, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
