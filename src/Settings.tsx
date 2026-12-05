import { useState } from 'react'
import type { FormEvent } from 'react'
import DashboardSidebar from './DashboardSidebar'
import type { NutritionGoals } from './settingsData'
import { goalFields, goalLabels as labels, goalUnits as units, goalsToForm, validateGoalForm, type GoalField, type GoalForm, type GoalErrors } from './nutritionGoalForm'
import { useUserData } from './UserDataContext'
import { useAuth } from './auth/useAuth'
import { useGuestDataImport } from './GuestDataImportContext'
import './Settings.css'

function Settings() {
  const { user } = useAuth()
  const { openImport } = useGuestDataImport()
  const { nutritionGoals: goals, loading, error, goalsSaving: _goalsSaving, saveNutritionGoals, retryUserData } = useUserData()
  const [importMessage, setImportMessage] = useState('')

  if (loading || !goals || error) return <div className="dashboard-shell"><DashboardSidebar active="settings" /><main className="dashboard-main settings-main">{loading && <p role="status">Loading your profile and nutrition goals…</p>}{error && <div className="storage-warning" role="alert"><span>{error}</span><button type="button" onClick={retryUserData}>Try again</button></div>}{!loading && !error && !goals && <p className="storage-warning" role="alert">Your nutrition goals are unavailable. Please refresh and try again.</p>}</main></div>

  return (
    <div className="dashboard-shell">
      <DashboardSidebar active="settings" />
      <main className="dashboard-main settings-main">
        <header className="settings-header">
          <div><p className="dashboard-kicker">Personalize your plan</p><h1>Settings</h1><p>Set the daily nutrition goals you want to work toward.</p></div>
        </header>
        <section className="settings-card" aria-labelledby="nutrition-goals-heading">
          <div className="settings-card-heading"><div><p className="dashboard-kicker">Your targets</p><h2 id="nutrition-goals-heading">Daily Nutrition Goals</h2><p>These goals will be used across your Dashboard, Food Log, History, and Profile.</p></div></div>
          <SettingsGoalEditor goals={goals} saveNutritionGoals={saveNutritionGoals} />
        </section>
        {user && <section className="settings-card settings-import-card" aria-labelledby="guest-import-heading"><div className="settings-card-heading"><div><p className="dashboard-kicker">Move browser data</p><h2 id="guest-import-heading">Import Guest Data</h2><p>Review and optionally copy data saved in guest mode into this account. Nothing is imported until you confirm it in the preview.</p></div></div><div className="settings-import-actions"><button className="settings-import-button" type="button" onClick={() => { const result = openImport(); setImportMessage(result.opened ? '' : result.reason === 'no-eligible-data' ? 'No eligible guest data is available in this browser.' : 'Guest data import is not ready yet. Please try again in a moment.') }}>Import Guest Data</button>{importMessage && <p className="settings-import-message" role="status">{importMessage}</p>}</div></section>}
        <section className="settings-card settings-legal-card" aria-labelledby="legal-privacy-heading"><div className="settings-card-heading"><div><p className="dashboard-kicker">Legal &amp; Privacy</p><h2 id="legal-privacy-heading">Your information and service terms</h2><p>Review how Calorie’d handles information and the terms for using the service.</p></div></div><nav className="legal-nav-rows" aria-label="Legal information"><a className="legal-nav-row" href="/privacy"><span className="legal-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3.5h9l3 3V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 3.5V7h4M8 11h8M8 15h6" /></svg></span><span className="legal-nav-copy"><strong>Privacy Policy</strong><span>How Calorie’d handles your information and privacy rights.</span></span><svg className="legal-nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></a><a className="legal-nav-row" href="/terms"><span className="legal-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3.5h9l3 3V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 3.5V7h4M8 11h8M8 15h8" /></svg></span><span className="legal-nav-copy"><strong>Terms of Service</strong><span>The terms that apply when you use Calorie’d.</span></span><svg className="legal-nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></a><a className="legal-nav-row" href="/founding-terms"><span className="legal-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></svg></span><span className="legal-nav-copy"><strong>Founding 100 Terms</strong><span>Membership eligibility, allocation, and lifetime benefits.</span></span><svg className="legal-nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></a></nav></section>
      </main>
    </div>
  )
}

function SettingsGoalEditor({ goals, saveNutritionGoals }: { goals: NutritionGoals; saveNutritionGoals: (goals: NutritionGoals) => Promise<boolean> }) {
  const [form, setForm] = useState<GoalForm>(() => goalsToForm(goals))
  const [errors, setErrors] = useState<GoalErrors>({})
  const [saved, setSaved] = useState(false)
  const [storageWarning, setStorageWarning] = useState('')
  const updateField = (field: GoalField, value: string) => { setSaved(false); setForm((current) => ({ ...current, [field]: value })); setErrors((current) => ({ ...current, [field]: undefined })) }
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const { errors: nextErrors, values } = validateGoalForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const didSave = await saveNutritionGoals(values)
    if (didSave) { setForm(goalsToForm(values)); setSaved(true); setStorageWarning('') }
    else { setSaved(false); setStorageWarning('Your goals could not be saved. Your changes are still in the form; please try again.') }
  }
  return <>{storageWarning && <p className="storage-warning" role="alert">{storageWarning}</p>}<form className="settings-form" onSubmit={handleSubmit} noValidate>{goalFields.map((field) => <div className="settings-field" key={field}><label htmlFor={`goal-${field}`}>{labels[field]} <span>({units[field]})</span></label><div className="settings-input-wrap"><input id={`goal-${field}`} type="number" min="0.01" step="any" value={form[field]} onChange={(event) => updateField(field, event.target.value)} aria-invalid={Boolean(errors[field])} aria-describedby={errors[field] ? `error-${field}` : undefined} /><span>{units[field]}</span></div>{errors[field] && <p className="settings-error" id={`error-${field}`}>{errors[field]}</p>}</div>)}<div className="settings-actions"><button className="settings-save-button" type="submit">Save Goals</button>{saved && <p className="settings-success" role="status">Nutrition goals saved successfully.</p>}</div></form></>
}

export default Settings
