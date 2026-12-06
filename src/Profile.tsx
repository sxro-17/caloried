import { useEffect, useRef, useState, type FormEvent } from 'react'
import './Profile.css'
import DashboardSidebar from './DashboardSidebar'
import { getInitials, type ProfileData } from './profileData'
import { useUserData } from './UserDataContext'
import { useAuth } from './auth/useAuth'
import FoundingMemberSection from './FoundingMemberSection'
import NutritionGoalsModal from './NutritionGoalsModal'

function ChevronRightIcon() {
  return <svg className="profile-security-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
}

type ProfileErrors = Partial<Record<keyof ProfileData, string>>

function Profile() {
  const { user } = useAuth()
  const { profile, nutritionGoals: goals, loading, error, profileSaving, saveProfile, retryUserData } = useUserData()
  const [form, setForm] = useState<ProfileData>({ displayName: '' })
  const [isEditing, setIsEditing] = useState(false)
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [storageWarning, setStorageWarning] = useState('')
  const [isGoalsModalOpen, setIsGoalsModalOpen] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)
  const displayName = profile?.displayName.trim() || 'User'
  const emailVerified = Boolean(user?.email_confirmed_at)

  useEffect(() => {
    if (!isEditing) return
    previouslyFocusedRef.current = document.activeElement as HTMLElement
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') { closeEditor(); return }
      if (event.key !== 'Tab') return
      const dialog = document.querySelector<HTMLElement>('.profile-modal')
      if (!dialog) return
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button, input, [href], [tabindex]:not([tabindex="-1"])')).filter((element) => !element.hasAttribute('disabled'))
      if (focusable.length === 0) { event.preventDefault(); return }
      const first = focusable[0]; const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => { document.removeEventListener('keydown', handleKeyDown); document.body.style.overflow = ''; previouslyFocusedRef.current?.focus() }
  }, [isEditing])

  function openEditor() { if (profile) { setForm(profile); setErrors({}); setIsEditing(true) } }
  function closeEditor() { setIsEditing(false); setErrors({}) }
  function updateField(field: keyof ProfileData, value: string) { setForm((current) => ({ ...current, [field]: value })); setErrors((current) => ({ ...current, [field]: undefined })) }
  function validateForm() { return form.displayName.trim() ? {} : { displayName: 'Enter a display name.' } }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const nextErrors = validateForm(); setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    const didSave = await saveProfile({ displayName: form.displayName.trim() })
    if (didSave) { setStorageWarning(''); setIsEditing(false) }
    else setStorageWarning('Your profile could not be saved. Your changes are still in the form; please try again.')
  }

  if (loading || !profile || !goals || error) return <div className="dashboard-shell profile-shell"><DashboardSidebar active="profile" /><main className="dashboard-main profile-main">{loading && <p role="status">Loading your profile and nutrition goals…</p>}{error && <div className="storage-warning" role="alert"><span>{error}</span><button type="button" onClick={retryUserData}>Try again</button></div>}{!loading && !error && (!profile || !goals) && <p className="storage-warning" role="alert">Your account data is unavailable.</p>}</main></div>

  return <div className="dashboard-shell profile-shell">
    <DashboardSidebar active="profile" />
    <main className="dashboard-main profile-main">
      {storageWarning && <p className="storage-warning" role="alert">{storageWarning}</p>}
      {profileSaving && <p role="status">Saving your profile…</p>}
      <header className="profile-page-header"><div><p className="dashboard-kicker">Your account</p><h1>Profile</h1><p className="profile-description">Manage your personal information and nutrition preferences.</p></div></header>
      <section className="profile-hero-card"><div className="profile-large-avatar">{getInitials(displayName)}</div><div><h2>{displayName}</h2><p>{user ? 'Calorie’d Member' : 'Guest mode'}</p></div><button className="profile-edit-button" type="button" onClick={openEditor}>Edit Profile</button></section>
      <div className="profile-content-grid"><section className="profile-info-card"><div className="profile-card-heading"><div><p className="dashboard-kicker">About your account</p><h2>Account Information</h2></div></div><dl className="profile-details"><div><dt>Display Name</dt><dd>{profile.displayName || '—'}</dd></div>{user ? <><div><dt>Email</dt><dd>{user.email || '—'}</dd></div><div><dt>Email Status</dt><dd><span className={`profile-verification-status ${emailVerified ? 'is-verified' : 'is-unverified'}`}>{emailVerified ? 'Verified' : 'Not verified'}</span></dd></div></> : <div><dt>Account</dt><dd>Guest mode</dd></div>}</dl>{!user && <a className="profile-create-account" href="/signup"><span><strong>Create an account</strong><small>Sync your data across devices and keep it with your account.</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></a>}</section><section className="profile-goals-card"><p className="dashboard-kicker">Your daily target</p><h2>My Nutrition Goals</h2><div className="profile-goal-value"><strong>{goals.calories.toLocaleString()}</strong><span>calories per day</span></div><button className="manage-goals-button" type="button" onClick={() => setIsGoalsModalOpen(true)}>Edit Goals</button></section></div>
      {user && <section className="profile-security-card" aria-labelledby="account-security-heading"><div><p className="dashboard-kicker">Protect your account</p><h2 id="account-security-heading">Account Security</h2><p>Manage your password using a secure reset email.</p></div><a className="profile-security-row" href="/forgot-password"><span className="profile-security-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg></span><span className="profile-security-copy"><strong>Change password</strong><small>We’ll send a secure password reset email.</small></span><ChevronRightIcon /></a></section>}
      <FoundingMemberSection />
    </main>
    {isEditing && <div className="profile-modal-backdrop" role="presentation"><section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title"><div className="profile-modal-header"><div><p className="dashboard-kicker">Your details</p><h2 id="edit-profile-title">Edit Profile</h2></div><button className="profile-modal-close" ref={closeButtonRef} type="button" onClick={closeEditor} aria-label="Close Edit Profile dialog">×</button></div><form className="profile-form" onSubmit={handleSubmit} noValidate><div className="profile-form-field profile-form-wide"><label htmlFor="profile-display-name">Display Name</label><input id="profile-display-name" type="text" value={form.displayName} onChange={(event) => updateField('displayName', event.target.value)} aria-invalid={Boolean(errors.displayName)} placeholder="A nickname or display name" />{errors.displayName && <span className="profile-field-error">{errors.displayName}</span>}</div><div className="profile-modal-actions"><button className="profile-cancel-button" type="button" onClick={closeEditor}>Cancel</button><button className="profile-save-button" type="submit">Save Changes</button></div></form></section></div>}
    <NutritionGoalsModal open={isGoalsModalOpen} onClose={() => setIsGoalsModalOpen(false)} />
  </div>
}

export default Profile
