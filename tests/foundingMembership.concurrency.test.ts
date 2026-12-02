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

describeDisposable('founding membership concurrency', () => {
  let admin: SupabaseClient
  const userIds: string[] = []

  beforeAll(async () => {
    const url = process.env.FOUNDING_TEST_SUPABASE_URL
    const key = process.env.FOUNDING_TEST_SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) throw new Error('Disposable Founding 100 test variables are missing.')
    assertLocalTestUrl(url)
    admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })

    const { data: config, error: configError } = await admin
      .from('founding_program_config')
      .select('enrollment_open, opened_at, closed_at, max_slots')
      .eq('program_key', 'founding_100')
      .maybeSingle()
    if (configError) throw configError
    if (!config || config.enrollment_open || config.opened_at || config.closed_at || config.max_slots !== 100) {
      throw new Error('Disposable database is not in the expected closed, empty Founding 100 state.')
    }

    const { data: slots, error: slotStateError } = await admin
      .from('founding_slot_allocations')
      .select('slot_number, verification_event_id')
    if (slotStateError) throw slotStateError
    if (slots.length !== 100 || slots.some((slot) => slot.verification_event_id !== null)) {
      throw new Error('Disposable database must contain exactly 100 unallocated slots.')
    }

    const { count: entitlementCount, error: entitlementStateError } = await admin
      .from('founding_entitlements')
      .select('user_id', { count: 'exact', head: true })
    if (entitlementStateError) throw entitlementStateError
    if (entitlementCount !== 0) throw new Error('Disposable database must not contain founding entitlements.')

    const { count: eventCount, error: eventStateError } = await admin
      .from('founding_verification_events')
      .select('event_id', { count: 'exact', head: true })
    if (eventStateError) throw eventStateError
    if (eventCount !== 0) throw new Error('Disposable database must not contain verification events.')

    const { error: delayError } = await admin
      .from('founding_program_config')
      .update({ processing_delay_seconds: 0 })
      .eq('program_key', 'founding_100')
    if (delayError) throw delayError

    const { error: openError } = await admin.rpc('open_founding_enrollment')
    if (openError) throw openError

    await Promise.all(Array.from({ length: 101 }, async (_, index) => {
      const { data, error } = await admin.auth.admin.createUser({
        email: `founding-concurrency-${Date.now()}-${index}@example.test`,
        password: 'FoundingTestPassword123!',
        email_confirm: true,
      })
      if (error || !data.user) throw error ?? new Error('Test user was not created.')
      userIds.push(data.user.id)
    }))
  })

  afterAll(async () => {
    await Promise.all(userIds.map((userId) => admin.auth.admin.deleteUser(userId)))
  })

  it('allocates exactly 100 slots under concurrent worker calls and rejects the 101st', async () => {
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

    expect(events).toHaveLength(101)
    expect(events.filter((event) => event.status === 'allocated')).toHaveLength(100)
    expect(events.filter((event) => event.status === 'skipped' && event.status_reason === 'program_full')).toHaveLength(1)
    expect(events.at(-1)).toMatchObject({ status: 'skipped', status_reason: 'program_full' })
  })
})
