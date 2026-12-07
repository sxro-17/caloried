// @vitest-environment node

import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const disposable = process.env.FOUNDING_TEST_DISPOSABLE === 'true'
const describeDisposable = describe.skipIf(!disposable)

function assertLocalTestUrl(rawUrl: string) {
  let parsedUrl: URL
  try {
    parsedUrl = new URL(rawUrl)
  } catch {
    throw new Error('FOUNDING_TEST_SUPABASE_URL must be a valid local URL.')
  }

  const allowedHosts = new Set(['127.0.0.1', 'localhost', '[::1]'])
  if (parsedUrl.protocol !== 'http:' || !allowedHosts.has(parsedUrl.hostname) || parsedUrl.port !== '54321') {
    throw new Error('Concurrency tests accept only the local Supabase API at http://127.0.0.1:54321, http://localhost:54321, or http://[::1]:54321.')
  }
}

function assertServiceRoleKey(rawKey: string) {
  const key = rawKey.trim()
  const segments = key.split('.')
  if (segments.length !== 3 || segments.some((segment) => segment.length === 0) || !/^ey[A-Za-z0-9._-]+$/.test(key)) {
    throw new Error('FOUNDING_TEST_SUPABASE_SERVICE_ROLE_KEY is not a compact local JWT.')
  }
}

function summarizeSetupError(error: unknown) {
  if (!error || typeof error !== 'object') return 'unknown error'
  const details = error as { code?: unknown; status?: unknown; message?: unknown }
  const message = typeof details.message === 'string'
    ? details.message.replace(/ey[A-Za-z0-9._-]+/g, '[redacted]').slice(0, 160)
    : 'unknown error'
  return `code=${String(details.code ?? 'none')} status=${String(details.status ?? 'none')} message=${message}`
}

type SetupResponse = { data: unknown; error: unknown; count?: number | null }

export async function runSetupOperation<T extends SetupResponse>(label: string, operation: () => Promise<T>) {
  console.info(`[founding-concurrency] ${label}: started`)
  try {
    const result = await operation()
    if (result.error) throw result.error
    console.info(`[founding-concurrency] ${label}: completed`)
    return result
  } catch (error) {
    console.error(`[founding-concurrency] ${label}: failed (${summarizeSetupError(error)})`)
    throw new Error(`Founding concurrency setup failed during ${label}.`)
  }
}

export function requireCount(label: string, response: SetupResponse) {
  if (typeof response.count !== 'number') {
    throw new Error(`${label} did not return an exact numeric count.`)
  }
  return response.count
}

describeDisposable('founding membership concurrency', () => {
  let admin: SupabaseClient
  let anonKey: string
  const userIds: string[] = []
  const userEmails = new Map<string, string>()
  const testPassword = 'FoundingTestPassword123!'

  beforeAll(async () => {
    const url = process.env.FOUNDING_TEST_SUPABASE_URL
    const key = process.env.FOUNDING_TEST_SUPABASE_SERVICE_ROLE_KEY
    anonKey = process.env.FOUNDING_TEST_SUPABASE_ANON_KEY ?? ''
    if (!url || !key || !anonKey) throw new Error('Disposable Founding 100 test variables are missing.')
    assertLocalTestUrl(url)
    assertServiceRoleKey(key)
    admin = createClient(url, key.trim(), { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } })

    const configResponse = await runSetupOperation('read program configuration', () => admin
      .from('founding_program_config')
      .select('enrollment_open, opened_at, closed_at, max_slots')
      .eq('program_key', 'founding_100')
      .maybeSingle())
    const config = configResponse.data as {
      enrollment_open: boolean
      opened_at: string | null
      closed_at: string | null
      max_slots: number
    } | null
    if (!config || config.enrollment_open || config.opened_at || config.closed_at || config.max_slots !== 100) {
      throw new Error('Disposable database is not in the expected closed, empty Founding 100 state.')
    }

    const slotsResponse = await runSetupOperation('read slot allocation state', () => admin
      .from('founding_slot_allocations')
      .select('slot_number, verification_event_id'))
    const slots = slotsResponse.data as Array<{ slot_number: number; verification_event_id: number | null }> | null
    if (!slots) throw new Error('Disposable database returned no slot allocation rows.')
    if (slots.length !== 100 || slots.some((slot) => slot.verification_event_id !== null)) {
      throw new Error('Disposable database must contain exactly 100 unallocated slots.')
    }

    const entitlementResponse = await runSetupOperation('read entitlement state', () => admin
      .from('founding_entitlements')
      .select('user_id', { count: 'exact', head: true }))
    const entitlementCount = requireCount('Founding entitlement state', entitlementResponse)
    if (entitlementCount !== 0) throw new Error('Disposable database must not contain founding entitlements.')

    const eventResponse = await runSetupOperation('read verification event state', () => admin
      .from('founding_verification_events')
      .select('event_id', { count: 'exact', head: true }))
    const eventCount = requireCount('Founding verification event state', eventResponse)
    if (eventCount !== 0) throw new Error('Disposable database must not contain verification events.')

    await runSetupOperation('disable processing grace period for test', () => admin
      .from('founding_program_config')
      .update({ processing_delay_seconds: 0 })
      .eq('program_key', 'founding_100'))

    await runSetupOperation('open disposable enrollment', () => admin.rpc('open_founding_enrollment'))

    // GoTrue performs an email-availability check for every createUser call.
    // Keep setup bounded so the disposable Auth/Postgres stack is not flooded;
    // the membership allocation race remains concurrent below.
    const creationBatchSize = 8
    for (let batchStart = 0; batchStart < 101; batchStart += creationBatchSize) {
      const batchSize = Math.min(creationBatchSize, 101 - batchStart)
      await Promise.all(Array.from({ length: batchSize }, async (_, offset) => {
        const index = batchStart + offset
        const email = `founding-concurrency-${Date.now()}-${index}@example.test`
        const userResponse = await runSetupOperation(`create eligible test user ${index + 1}`, () => admin.auth.admin.createUser({
          email,
          password: testPassword,
          email_confirm: true,
        }))
        const user = (userResponse.data as { user?: { id: string } } | null)?.user
        if (!user) throw new Error(`Test user ${index + 1} was not created.`)
        userIds.push(user.id)
        userEmails.set(user.id, email)
      }))
    }
  }, 30000)

  async function signInAs(userId: string) {
    const email = userEmails.get(userId)
    if (!email) throw new Error(`No test email recorded for ${userId}.`)
    const client = createClient(process.env.FOUNDING_TEST_SUPABASE_URL!, anonKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } })
    const { error } = await client.auth.signInWithPassword({ email, password: testPassword })
    if (error) throw error
    return client
  }

  afterAll(async () => {
    if (!admin || userIds.length === 0) return
    const cleanupResults = await Promise.allSettled(userIds.map(async (userId) => {
      const { error } = await admin.auth.admin.deleteUser(userId)
      if (error) throw error
    }))
    const cleanupFailure = cleanupResults.find((result) => result.status === 'rejected')
    if (cleanupFailure?.status === 'rejected') {
      console.error(`[founding-concurrency] cleanup failed (${summarizeSetupError(cleanupFailure.reason)})`)
      throw new Error('Founding concurrency test cleanup failed.')
    }
  }, 30000)

  it('allocates exactly 100 slots under concurrent worker calls and rejects the 101st', async () => {
    const pendingClient = await signInAs(userIds[0])
    const pendingStatus = await pendingClient.rpc('get_my_founding_membership_status')
    expect(pendingStatus.error).toBeNull()
    expect(pendingStatus.data).toEqual([{ status: 'pending', reason: 'awaiting_allocation' }])

    const unresolvedEmail = `founding-unresolved-${Date.now()}@example.test`
    const unresolvedResponse = await admin.auth.admin.createUser({ email: unresolvedEmail, password: testPassword, email_confirm: true })
    if (unresolvedResponse.error || !unresolvedResponse.data.user) throw unresolvedResponse.error ?? new Error('Unresolved fixture was not created.')
    const unresolvedUserId = unresolvedResponse.data.user.id
    userIds.push(unresolvedUserId)
    userEmails.set(unresolvedUserId, unresolvedEmail)
    const unresolvedClient = await signInAs(unresolvedUserId)
    const unconfirmedEmail = `founding-unresolved-unconfirmed-${Date.now()}@example.test`
    const unconfirmResponse = await admin.auth.admin.updateUserById(unresolvedUserId, { email: unconfirmedEmail, email_confirm: false })
    if (unconfirmResponse.error || !unconfirmResponse.data.user) throw unconfirmResponse.error ?? new Error('Unresolved fixture update did not return a user.')
    const actualUser = await admin.auth.admin.getUserById(unresolvedUserId)
    if (actualUser.error || !actualUser.data.user) throw actualUser.error ?? new Error('Unresolved fixture could not be reloaded.')
    expect(actualUser.data.user.email_confirmed_at).toBeNull()
    const unresolvedStatus = await unresolvedClient.rpc('get_my_founding_membership_status')
    expect(unresolvedStatus.error).toBeNull()
    expect(unresolvedStatus.data).toEqual([{ status: 'unresolved', reason: 'email_not_verified' }])

    const workerResults = await Promise.all(
      Array.from({ length: 12 }, () => admin.rpc('process_founding_verification_events', { p_limit: 100 })),
    )
    const workerError = workerResults.find(({ error }) => error)?.error
    if (workerError) throw workerError

    const { count: entitlementCount, error: entitlementError } = await admin
      .from('founding_entitlements')
      .select('user_id', { count: 'exact', head: true })
    if (entitlementError) throw entitlementError

    const { count: slotCount, error: slotError } = await admin
      .from('founding_slot_allocations')
      .select('slot_number', { count: 'exact', head: true })
      .not('verification_event_id', 'is', null)
    if (slotError) throw slotError

    expect(entitlementCount).toBe(100)
    expect(slotCount).toBe(100)

    const { data: events, error: eventError } = await admin
      .from('founding_verification_events')
      .select('user_id, status, status_reason, verified_at, event_id')
      .in('user_id', userIds)
      .order('verified_at', { ascending: true })
      .order('event_id', { ascending: true })
    if (eventError) throw eventError

    expect(events).toHaveLength(102)
    expect(events.filter((event) => event.status === 'allocated')).toHaveLength(100)
    expect(events.filter((event) => event.status === 'skipped' && event.status_reason === 'program_full')).toHaveLength(2)
    expect(events.at(-1)).toMatchObject({ status: 'skipped', status_reason: 'program_full' })

    const confirmedStatus = await pendingClient.rpc('get_my_founding_membership_status')
    expect(confirmedStatus.data).toEqual([{ status: 'confirmed', reason: 'allocated' }])

    const standardClient = await signInAs(userIds[100])
    const standardStatus = await standardClient.rpc('get_my_founding_membership_status')
    expect(standardStatus.data).toEqual([{ status: 'not_member', reason: 'program_full' }])

    const crossAccountAttempt = await pendingClient.rpc('get_my_founding_membership_status', { user_id: userIds[100] })
    expect(crossAccountAttempt.data).toBeNull()
    expect(crossAccountAttempt.error).toBeTruthy()
  })
})
