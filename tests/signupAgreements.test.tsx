import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { AuthContextValue } from '../src/auth/AuthContext'

const mocks = vi.hoisted(() => ({ rpc: vi.fn().mockResolvedValue({ data: null, error: null }) }))
vi.mock('../src/supabaseClient', () => ({ supabase: mocks }))

import Signup from '../src/Signup'
import { AuthContext } from '../src/auth/AuthContext'

function renderSignup(signUp = vi.fn().mockResolvedValue({ error: 'test', confirmationRequired: false })) {
  const value = { session: null, user: null, loading: false, signUp, resendVerification: vi.fn(), signIn: vi.fn(), signOut: vi.fn(), resetPassword: vi.fn(), updatePassword: vi.fn() } as unknown as AuthContextValue
  return { signUp, ...render(<AuthContext.Provider value={value}><Signup /></AuthContext.Provider>) }
}

describe('signup agreements', () => {
  it('requires both unchecked-by-default agreements before creating an account', async () => {
    const { signUp } = renderSignup()
    expect((screen.getByRole('checkbox', { name: 'I confirm that I am at least 18 years old.' }) as HTMLInputElement).checked).toBe(false)
    expect((screen.getByRole('checkbox', { name: /I agree to the Terms of Service/ }) as HTMLInputElement).checked).toBe(false)
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'adult@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText(/Please confirm that you are at least 18/)).toBeTruthy()
    expect(signUp).not.toHaveBeenCalled()
  })

  it('allows submission only after both agreements are accepted and exposes legal links', async () => {
    const { signUp } = renderSignup()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'adult@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('checkbox', { name: 'I confirm that I am at least 18 years old.' }))
    fireEvent.click(screen.getByRole('checkbox', { name: /I agree to the Terms of Service/ }))
    expect(screen.getAllByRole('link', { name: 'Terms of Service' }).some((link) => link.getAttribute('href') === '/terms')).toBe(true)
    expect(screen.getAllByRole('link', { name: 'Privacy Policy' }).some((link) => link.getAttribute('href') === '/privacy')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    await waitFor(() => expect(signUp).toHaveBeenCalledWith('adult@example.com', 'password123'))
  })
})
