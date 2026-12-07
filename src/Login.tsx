import { useEffect, useState, type FormEvent } from 'react'
import AuthLayout from './auth/AuthLayout'
import { useAuth } from './auth/useAuth'
import PasswordField from './auth/PasswordField'
import './Auth.css'
import { isValidEmail } from './auth/validation'

function Login() {
  const { user, loading, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const [errorField, setErrorField] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { if (!loading && user) window.location.assign('/dashboard') }, [loading, user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(''); setErrorField(''); setErrorCode('')
    if (!isValidEmail(email)) { setError('Enter a valid email address.'); setErrorField('email'); return }
    if (!password) { setError('Enter your password.'); setErrorField('password'); return }
    setSubmitting(true)
    const result = await signIn(email.trim(), password)
    setSubmitting(false)
    if (result.error) { setError(result.error); setErrorCode(result.errorCode ?? '') }
    else window.location.assign('/dashboard')
  }

  return <AuthLayout legalLinks eyebrow="Welcome back" title="Log in" description="Sign in to your Calorie’d account. You can still use the app as a guest."><form className="auth-form" onSubmit={handleSubmit} noValidate><div className="auth-field"><label htmlFor="login-email">Email</label><input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={errorField === 'email'} /></div><PasswordField id="login-password" label="Password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} invalid={errorField === 'password'} />{error && <p className="auth-error" role="alert">{error}{errorCode === 'email_not_confirmed' && <> <a href={`/verify-email?email=${encodeURIComponent(email.trim())}`}>Open verification options</a></>}</p>}<button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Log in'}</button><a className="auth-secondary-link" href="/forgot-password">Forgot your password?</a></form><p className="auth-switch">New to Calorie’d? <a href="/signup">Create an account</a></p></AuthLayout>
}

export default Login
