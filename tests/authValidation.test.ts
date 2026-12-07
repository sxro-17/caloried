import { describe, expect, it } from 'vitest'
import { isValidEmail, MIN_PASSWORD_LENGTH, passwordRequirements } from '../src/auth/validation'
import { authErrorMessage } from '../src/auth/authErrors'

describe('authentication validation and safe feedback', () => {
  it('matches production password policy and reports the live requirement', () => {
    expect(MIN_PASSWORD_LENGTH).toBe(8)
    expect(passwordRequirements('1234567')[0].valid).toBe(false)
    expect(passwordRequirements('12345678')[0].valid).toBe(true)
  })

  it('validates email input without exposing account existence', () => {
    expect(isValidEmail('person@example.com')).toBe(true)
    expect(isValidEmail('person@example')).toBe(false)
    expect(authErrorMessage('sign in', { status: 400, message: 'Invalid login credentials' })).toContain('email and password')
  })

  it('handles verification, disabled signup, network, and rate-limit states', () => {
    expect(authErrorMessage('sign in', { code: 'email_not_confirmed' })).toContain('verify your email')
    expect(authErrorMessage('sign up', { message: 'Signups not allowed' })).toContain('registration')
    expect(authErrorMessage('verification resend', { message: 'Failed to fetch' })).toContain('connection')
    expect(authErrorMessage('password update', { status: 429 })).toContain('Too many')
  })
})
