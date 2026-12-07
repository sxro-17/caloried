export const MIN_PASSWORD_LENGTH = 8

export function isValidEmail(email: string) {
  return /^\S+@\S+\.\S+$/.test(email.trim())
}

export function passwordRequirements(password: string) {
  return [{ label: 'At least 8 characters', valid: password.length >= MIN_PASSWORD_LENGTH }]
}
