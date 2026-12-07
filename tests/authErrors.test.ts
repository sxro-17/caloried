import { describe, expect, it } from 'vitest'
import { authErrorMessage } from '../src/auth/authErrors'

describe('authentication error messages', () => {
  it('uses action-specific sign-in messaging for invalid credentials', () => {
    expect(authErrorMessage('sign in', { status: 400, error_code: 'invalid_credentials' })).toBe('Incorrect email or password. Please try again.')
  })

  it('does not use password-reset wording for account creation errors', () => {
    expect(authErrorMessage('sign up', { status: 400, code: 'user_already_exists', message: 'User already registered' })).toContain('account may already exist')
  })

  it('keeps service and rate-limit failures generic and safe', () => {
    expect(authErrorMessage('sign up', { status: 429 })).toContain('Too many authentication attempts')
    expect(authErrorMessage('password reset', { status: 500 })).toContain('temporarily unavailable')
  })

  it('explains when a new password matches the current password', () => {
    expect(authErrorMessage('password update', { status: 422, code: 'same_password' })).toBe('Your new password must be different from your current password.')
  })
})
