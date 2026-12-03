import { useEffect, useRef, useState, type FormEvent } from 'react'
import './NutritionGoalsModal.css'
import { useUserData } from './UserDataContext'
import { goalFields, goalLabels, goalUnits, goalsToForm, validateGoalForm, type GoalErrors, type GoalForm } from './nutritionGoalForm'

type NutritionGoalsModalProps = { open: boolean; onClose: () => void }

function NutritionGoalsModal({ open, onClose }: NutritionGoalsModalProps) {
  const { nutritionGoals: goals, goalsSaving, saveNutritionGoals } = useUserData()
  const [form, setForm] = useState<GoalForm | null>(null)
  const [errors, setErrors] = useState<GoalErrors>({})
  const [status, setStatus] = useState<'idle' | 'saved'>('idle')
  const [saveError, setSaveError] = useState('')
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open || !goals) return
    setForm(goalsToForm(goals))
    setErrors({})
    setStatus('idle')
    setSaveError('')
  }, [goals, open])

  useEffect(() => {
    if (!open) return
    previouslyFocusedRef.current = document.activeElement as HTMLElement
    const focusTimer = window.setTimeout(() => firstInputRef.current?.focus(), 0)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = ''
      previouslyFocusedRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !goalsSaving) { onClose(); return }
      if (event.key !== 'Tab') return
      const dialog = document.querySelector<HTMLElement>('.nutrition-goals-modal')
      if (!dialog) return
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button, input, [href], [tabindex]:not([tabindex="-1"])')).filter((element) => !element.hasAttribute('disabled'))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [goalsSaving, onClose, open])

  if (!open || !form || !goals) return null

  function updateField(field: keyof GoalForm, value: string) {
    setForm((current) => current ? { ...current, [field]: value } : current)
    setErrors((current) => ({ ...current, [field]: undefined }))
    setStatus('idle')
    setSaveError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (goalsSaving) return
    if (!form) return
    const formToValidate = form
    const result = validateGoalForm(formToValidate)
    setErrors(result.errors)
    if (Object.keys(result.errors).length > 0) return
    const didSave = await saveNutritionGoals(result.values)
    if (didSave) {
      setForm(goalsToForm(result.values))
      setErrors({})
      setSaveError('')
      setStatus('saved')
    } else {
      setStatus('idle')
      setSaveError('Your goals could not be saved. Your changes are still in the form; please try again.')
    }
  }

  return (
    <div className="nutrition-goals-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !goalsSaving) onClose() }}>
      <section className="nutrition-goals-modal" role="dialog" aria-modal="true" aria-labelledby="nutrition-goals-modal-title" aria-describedby="nutrition-goals-modal-description">
        <div className="nutrition-goals-modal-header">
          <div><p className="dashboard-kicker">Your targets</p><h2 id="nutrition-goals-modal-title">Edit Nutrition Goals</h2><p id="nutrition-goals-modal-description">Update the daily targets used across your nutrition summaries.</p></div>
          <button className="nutrition-goals-close" ref={closeButtonRef} type="button" onClick={onClose} disabled={goalsSaving} aria-label="Close nutrition goals dialog">×</button>
        </div>
        {saveError && <p className="nutrition-goals-error" role="alert">{saveError}</p>}
        {status === 'saved' && <p className="nutrition-goals-success" role="status">Nutrition goals saved successfully.</p>}
        <form className="nutrition-goals-form" onSubmit={handleSubmit} noValidate>
          {goalFields.map((field, index) => <div className="nutrition-goals-field" key={field}>
            <label htmlFor={`nutrition-goal-${field}`}>{goalLabels[field]} <span>({goalUnits[field]})</span></label>
            <div className="nutrition-goals-input-wrap"><input ref={index === 0 ? firstInputRef : undefined} id={`nutrition-goal-${field}`} type="number" min="0.01" step="any" value={form[field]} onChange={(event) => updateField(field, event.target.value)} aria-invalid={Boolean(errors[field])} aria-describedby={errors[field] ? `nutrition-goal-error-${field}` : undefined} /><span>{goalUnits[field]}</span></div>
            {errors[field] && <p className="nutrition-goals-field-error" id={`nutrition-goal-error-${field}`}>{errors[field]}</p>}
          </div>)}
          <div className="nutrition-goals-actions"><button className="nutrition-goals-cancel" type="button" onClick={onClose} disabled={goalsSaving}>Cancel</button><button className="nutrition-goals-save" type="submit" disabled={goalsSaving}>{goalsSaving ? 'Saving…' : 'Save Changes'}</button></div>
        </form>
      </section>
    </div>
  )
}

export default NutritionGoalsModal
