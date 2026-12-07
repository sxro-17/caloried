import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
}))

vi.mock('../src/supabaseClient', () => ({ supabase: { auth } }))

import Login from '../src/Login'
import { AuthProvider } from '../src/auth/AuthProvider'

function renderLogin() {
  return render(<AuthProvider><Login /></AuthProvider>)
}

async function submitLogin() {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'person@example.com' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-password' } })
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await waitFor(() => expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'person@example.com', password: 'wrong-password' }))
}

describe('login authentication error flow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    auth.getSession.mockResolvedValue({ data: { session: null } })
    auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } })
  })

  it('propagates invalid_credentials and renders the specific safe message', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { session: null }, error: { status: 400, code: 'invalid_credentials', message: 'Invalid login credentials' } })
    renderLogin()
    await submitLogin()
    expect(await screen.findByText('Incorrect email or password. Please try again.')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Open verification options' })).toBeNull()
  })

  it('propagates email_not_confirmed and exposes the verification screen path', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { session: null }, error: { status: 400, code: 'email_not_confirmed', message: 'Email not confirmed' } })
    renderLogin()
    await submitLogin()
    expect(await screen.findByText(/Please verify your email/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open verification options' }).getAttribute('href')).toBe('/verify-email?email=person%40example.com')
    expect(screen.queryByText('Incorrect email or password. Please try again.')).toBeNull()
  })
})
