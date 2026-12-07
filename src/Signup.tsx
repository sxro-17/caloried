import { useEffect, useState, type FormEvent } from 'react'
import AuthLayout from './auth/AuthLayout'
import { useAuth } from './auth/useAuth'
import PasswordField from './auth/PasswordField'
import { isValidEmail, MIN_PASSWORD_LENGTH } from './auth/validation'
import { getLegalHref } from './legalRoutes'
import './Auth.css'

const signupEmailStorageKey = 'caloried-signup-email'
const signupAgreementsStorageKey = 'caloried-signup-agreements'

function Signup() {
  const { user, loading, signUp } = useAuth()
  const [email, setEmail] = useState(() => sessionStorage.getItem(signupEmailStorageKey) ?? '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isAdult, setIsAdult] = useState(() => sessionStorage.getItem(signupAgreementsStorageKey) === 'accepted')
  const [agreesToLegal, setAgreesToLegal] = useState(() => sessionStorage.getItem(signupAgreementsStorageKey) === 'accepted')
  const [error, setError] = useState('')
  const [errorField, setErrorField] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { if (!loading && user) window.location.assign('/dashboard') }, [loading, user])

  function updateAgreementState(nextIsAdult: boolean, nextAgreesToLegal: boolean) {
    setIsAdult(nextIsAdult); setAgreesToLegal(nextAgreesToLegal)
    if (nextIsAdult && nextAgreesToLegal && errorField === 'agreements') { setError(''); setErrorField('') }
    if (nextIsAdult && nextAgreesToLegal) sessionStorage.setItem(signupAgreementsStorageKey, 'accepted')
    else sessionStorage.removeItem(signupAgreementsStorageKey)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setErrorField('')
    if (!isValidEmail(email)) { setError('Enter a valid email address.'); setErrorField('email'); return }
    if (password.length < MIN_PASSWORD_LENGTH) { setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`); setErrorField('password'); return }
    if (password !== confirmPassword) { setError('Passwords do not match.'); setErrorField('confirmPassword'); return }
    if (!isAdult || !agreesToLegal) { setError('Please confirm that you are at least 18 and agree to the Terms of Service and Privacy Policy.'); setErrorField('agreements'); return }
    setSubmitting(true); const result = await signUp(email.trim(), password); setSubmitting(false)
    if (result.error) setError(result.error)
    else if (result.confirmationRequired) { sessionStorage.setItem('caloried-verification-email', email.trim()); window.location.assign('/verify-email') }
    else window.location.assign('/dashboard')
  }

  return <AuthLayout eyebrow="Start simply" title="Create an account" description="Save your account access while keeping the current guest experience available."><form className="auth-form" onSubmit={handleSubmit} noValidate><div className="auth-field signup-email-field"><label htmlFor="signup-email">Email</label><input id="signup-email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); sessionStorage.setItem(signupEmailStorageKey, event.target.value) }} aria-invalid={errorField === 'email'} /></div><PasswordField id="signup-password" label="Password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} invalid={errorField === 'password'} showRequirements /><PasswordField id="signup-confirm-password" label="Confirm password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} invalid={errorField === 'confirmPassword'} /><fieldset className="signup-agreements" aria-describedby={errorField === 'agreements' ? 'signup-agreement-error' : undefined} aria-invalid={errorField === 'agreements'}><legend className="sr-only">Required agreements</legend><label className="agreement-row"><input type="checkbox" checked={isAdult} onChange={(event) => updateAgreementState(event.target.checked, agreesToLegal)} /><span>I confirm that I am at least 18 years old.</span></label><label className="agreement-row"><input type="checkbox" checked={agreesToLegal} onChange={(event) => updateAgreementState(isAdult, event.target.checked)} /><span>I agree to the <a href={getLegalHref('/terms', '/signup')}>Terms of Service</a> and acknowledge the <a href={getLegalHref('/privacy', '/signup')}>Privacy Policy</a>.</span></label>{errorField === 'agreements' && <p className="auth-error agreement-error" id="signup-agreement-error" role="alert">{error}</p>}</fieldset>{error && errorField !== 'agreements' && <p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button></form><p className="auth-legal-copy">By creating an account, you acknowledge the <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>.</p><p className="auth-switch">Already have an account? <a href="/login">Log in</a></p></AuthLayout>
}
export default Signup
