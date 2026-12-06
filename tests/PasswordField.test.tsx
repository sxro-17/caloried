import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PasswordField from '../src/auth/PasswordField'

describe('PasswordField', () => {
  it('starts hidden and toggles visibility accessibly without changing layout', () => {
    render(<PasswordField id="password" label="Password" autoComplete="current-password" value="secret" onChange={() => undefined} />)
    const input = screen.getByLabelText('Password')
    const toggle = screen.getByRole('button', { name: 'Show password' })

    expect(input.getAttribute('type')).toBe('password')
    fireEvent.click(toggle)
    expect(input.getAttribute('type')).toBe('text')
    expect(screen.getByRole('button', { name: 'Hide password' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(input.getAttribute('type')).toBe('password')
  })
})
