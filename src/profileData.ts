import { useEffect, useState } from 'react'
import { isValidProfileData } from './dataValidation'

export type ProfileData = { displayName: string }

export const profileStorageKey = 'caloried-profile-v1'
const profileUpdatedEvent = 'caloried-profile-updated'
export const defaultProfile: ProfileData = { displayName: 'User' }

export function normalizeProfileValue(value: unknown): ProfileData | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as { displayName?: unknown; fullName?: unknown }
  const displayName = typeof candidate.displayName === 'string' ? candidate.displayName : candidate.fullName
  if (typeof displayName !== 'string') return null
  const normalized = { displayName: displayName.trim() }
  return isValidProfileData(normalized) ? normalized : null
}

function isLegacyProfileValue(value: unknown) {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return ['fullName', 'age', 'height', 'weight'].some((field) => field in candidate)
}

export function loadProfile(): ProfileData {
  try {
    const storedProfile = localStorage.getItem(profileStorageKey)
    if (!storedProfile) return defaultProfile
    const parsedProfile: unknown = JSON.parse(storedProfile)
    const normalized = normalizeProfileValue(parsedProfile)
    if (!normalized) {
      if (isLegacyProfileValue(parsedProfile)) localStorage.removeItem(profileStorageKey)
      return defaultProfile
    }
    if (JSON.stringify(parsedProfile) !== JSON.stringify(normalized)) localStorage.setItem(profileStorageKey, JSON.stringify(normalized))
    return normalized
  } catch { return defaultProfile }
}

export function saveProfile(profile: ProfileData) {
  if (!isValidProfileData(profile)) return false
  try {
    localStorage.setItem(profileStorageKey, JSON.stringify(profile))
    window.dispatchEvent(new Event(profileUpdatedEvent))
    return true
  } catch { return false }
}

export function useProfile() {
  const [profile, setProfile] = useState<ProfileData>(loadProfile)
  useEffect(() => {
    const syncProfile = () => setProfile(loadProfile())
    window.addEventListener('storage', syncProfile)
    window.addEventListener(profileUpdatedEvent, syncProfile)
    return () => { window.removeEventListener('storage', syncProfile); window.removeEventListener(profileUpdatedEvent, syncProfile) }
  }, [])
  return [profile, setProfile] as const
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('')
}
