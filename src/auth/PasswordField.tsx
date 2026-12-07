import { useState, type ChangeEvent } from 'react'
import { passwordRequirements } from './validation'

type PasswordFieldProps = {
  id: string
  label: string
  value: string
  autoComplete: string
  invalid?: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  hint?: string
  showRequirements?: boolean
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  if (hidden) return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18" /><path d="M10.94 10.94a3 3 0 1 0 4.24 4.24" /><path d="M6.71 6.71C4.93 7.83 3.5 9.66 2.37 12a1 1 0 0 0 0 .88C4.12 16.37 7.64 19 12 19c1.68 0 3.26-.39 4.66-1.08" /><path d="M10.73 5.08A10.75 10.75 0 0 1 21.63 11.5a1 1 0 0 1 0 .88c-.33.65-.73 1.27-1.2 1.84" /></svg>
}

export default function PasswordField({ id, label, value, autoComplete, invalid, onChange, hint, showRequirements }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  return <div className="auth-field">
    <label htmlFor={id}>{label}</label>
    <div className="password-input-wrap">
      <input id={id} type={visible ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={onChange} aria-invalid={invalid} />
      <button className="password-visibility-toggle" type="button" aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={visible} onClick={() => setVisible((current) => !current)}>
        <EyeIcon hidden={visible} />
      </button>
    </div>
    {hint && <small>{hint}</small>}
    {showRequirements && <ul className="password-requirements" aria-label={`${label} requirements`}>{passwordRequirements(value).map((requirement) => <li className={requirement.valid ? 'is-valid' : ''} key={requirement.label}><span aria-hidden="true">{requirement.valid ? '✓' : '○'}</span>{requirement.label}</li>)}</ul>}
  </div>
}
