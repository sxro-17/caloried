import { useState, type FormEvent } from 'react'
import AuthLayout from './auth/AuthLayout'
import { useAuth } from './auth/useAuth'
import PasswordField from './auth/PasswordField'
import { MIN_PASSWORD_LENGTH } from './auth/validation'
import './Auth.css'

function UpdatePassword() {
  const { user, loading, updatePassword } = useAuth()
  const [password, setPassword] = useState(''); const [confirmPassword, setConfirmPassword] = useState(''); const [error, setError] = useState(''); const [errorField, setErrorField] = useState(''); const [message, setMessage] = useState(''); const [submitting, setSubmitting] = useState(false)
  const recoveryLinkError = !loading && !user ? 'This password reset link is invalid or has expired. Request a new link to continue.' : ''
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setErrorField(''); setMessage('')
    if (password.length < MIN_PASSWORD_LENGTH) { setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`); setErrorField('password'); return }
    if (password !== confirmPassword) { setError('Passwords do not match.'); setErrorField('confirmPassword'); return }
    setSubmitting(true); const result = await updatePassword(password); setSubmitting(false)
    if (result.error) setError(result.error); else setMessage('Your password has been updated. You can now use it to log in.')
  }
  return <AuthLayout eyebrow="Account recovery" title="Choose a new password" description="Set a new password for your Calorie’d account.">{!loading && user ? <form className="auth-form" onSubmit={handleSubmit} noValidate><PasswordField id="new-password" label="New password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} invalid={errorField === 'password'} showRequirements /><PasswordField id="confirm-new-password" label="Confirm new password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} invalid={errorField === 'confirmPassword'} />{error && <p className="auth-error" role="alert">{error}</p>}{message && <p className="auth-success" role="status">{message}</p>}<button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Updating…' : 'Update password'}</button></form> : !loading && <p className="auth-error" role="alert">{recoveryLinkError}</p>}</AuthLayout>
}
export default UpdatePassword
