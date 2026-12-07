import { supabase } from './supabaseClient'

export type FoundingMembership = {
  entitlement_type: 'founding_lifetime'
  granted_at: string
}

export type FoundingProgramStatus = {
  enrollment_open: boolean
  remaining_slots: number
}

export type FoundingMembershipStatus = {
  status: 'confirmed' | 'pending' | 'not_member' | 'unresolved'
  reason: string | null
}

export async function loadMyFoundingMembershipStatus() {
  try {
    const { data, error } = await supabase.rpc('get_my_founding_membership_status')
    const result = Array.isArray(data) ? data[0] : data
    return { status: (result as FoundingMembershipStatus | null) ?? null, error }
  } catch (error) {
    return { status: null, error }
  }
}

export async function loadFoundingMembership() {
  try {
    const { data, error } = await supabase
      .from('founding_entitlements')
      .select('entitlement_type, granted_at')
      .maybeSingle()

    return { membership: (data as FoundingMembership | null) ?? null, error }
  } catch (error) {
    return { membership: null, error }
  }
}

export async function loadFoundingProgramStatus() {
  try {
    const { data, error } = await supabase.rpc('get_founding_program_status')
    const status = Array.isArray(data) ? data[0] : data
    return { status: (status as FoundingProgramStatus | null) ?? null, error }
  } catch (error) {
    return { status: null, error }
  }
}
