export type AuthAction = 'sign in' | 'sign up' | 'sign out' | 'password reset' | 'password update' | 'verification resend'

type AuthErrorLike = {
  status?: number
  code?: string
  error_code?: string
  message?: string
}

export function authErrorCode(error: AuthErrorLike | null) {
  return error?.code ?? error?.error_code
}

function hasMessage(error: AuthErrorLike, phrase: string) {
  return error.message?.toLowerCase().includes(phrase) ?? false
}

export function authErrorMessage(action: AuthAction, error: AuthErrorLike | null) {
  if (!error) return null
  if (error.status === 429) return 'Too many authentication attempts. Please wait a moment and try again.'
  if (hasMessage(error, 'network') || hasMessage(error, 'fetch')) return 'We could not reach the authentication service. Check your connection and try again.'
  if (error.status !== undefined && error.status >= 500) return 'Authentication is temporarily unavailable. Please try again shortly.'

  if (action === 'sign in' && (error.code === 'email_not_confirmed' || error.error_code === 'email_not_confirmed' || hasMessage(error, 'email not confirmed'))) return 'Please verify your email before logging in. Use the verification email or request a new one below.'
  if (action === 'sign in' && authErrorCode(error) === 'invalid_credentials') return 'Incorrect email or password. Please try again.'
  if (action === 'sign in') return 'We could not log you in. Check your email and password and try again.'
  if (action === 'sign up' && (error.code === 'user_already_exists' || error.error_code === 'user_already_exists' || hasMessage(error, 'already registered'))) return 'An account may already exist for this email. Try logging in or resetting your password.'
  if (action === 'sign up' && (hasMessage(error, 'signup is disabled') || hasMessage(error, 'signups not allowed'))) return 'New account registration is currently unavailable. Please try again later.'
  if (action === 'password update' && authErrorCode(error) === 'same_password') return 'Your new password must be different from your current password.'
  if ((action === 'sign up' || action === 'password update') && (hasMessage(error, 'password') && (hasMessage(error, 'weak') || hasMessage(error, 'at least') || hasMessage(error, 'characters')))) return 'Choose a stronger password with at least 8 characters.'
  if (action === 'sign up') return 'We could not create your account. Check your details and try again.'
  if (action === 'password reset') return 'We could not send a password reset email. Check your email address and try again.'
  if (action === 'password update') return 'We could not update your password. Check the password requirements and try again.'
  if (action === 'verification resend') return 'We could not resend the verification email. Check your connection and try again.'
  return 'We could not sign you out. Please try again.'
}
