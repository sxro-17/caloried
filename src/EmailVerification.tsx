import { useEffect, useState, type FormEvent } from 'react'
import AuthLayout from './auth/AuthLayout'
import { useAuth } from './auth/useAuth'
import './Auth.css'

const COOLDOWN_SECONDS = 30
function EmailIcon() { return <svg className="verification-icon" viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="10" width="36" height="28" rx="5" /><path d="m8 14 16 13 16-13" /></svg> }
export default function EmailVerification() {
  const { resendVerification } = useAuth()
  const [email, setEmail] = useState(() => new URLSearchParams(window.location.search).get('email') ?? sessionStorage.getItem('caloried-verification-email') ?? '')
  const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [submitting, setSubmitting] = useState(false); const [cooldown, setCooldown] = useState(0)
  useEffect(() => { if (!cooldown) return; const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000); return () => window.clearInterval(timer) }, [cooldown])
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setMessage('')
    if (!email.trim()) { setError('Enter the email address you used to sign up.'); return }
    if (cooldown || submitting) return
    setSubmitting(true); const result = await resendVerification(email.trim()); setSubmitting(false)
    if (result.error) setError(result.error); else { setMessage('A new verification email is on its way.'); setCooldown(COOLDOWN_SECONDS) }
  }
  return <AuthLayout eyebrow="Almost there" title="Check your inbox" description="We sent a verification link to finish setting up your Calorie’d account."><div className="verification-panel"><EmailIcon /><p className="verification-email">{email || 'your email address'}</p><p>Open the email and select the verification link. If you do not see it within a few minutes, check your spam or junk folder.</p></div><form className="auth-form verification-form" onSubmit={handleSubmit} noValidate><div className="auth-field"><label htmlFor="verification-email">Email address</label><input id="verification-email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); sessionStorage.setItem('caloried-verification-email', event.target.value) }} aria-invalid={Boolean(error)} /></div>{error && <p className="auth-error" role="alert">{error}</p>}{message && <p className="auth-success" role="status">{message}</p>}<button className="auth-submit" type="submit" disabled={submitting || cooldown > 0}>{submitting ? 'Sending…' : cooldown ? `Resend available in ${cooldown}s` : 'Resend verification email'}</button></form><p className="auth-switch"><a href="/login">Back to log in</a></p></AuthLayout>
}
