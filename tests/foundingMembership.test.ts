import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
}))

vi.mock('../src/supabaseClient', () => ({ supabase: mocks }))

import { loadFoundingMembership, loadFoundingProgramStatus } from '../src/foundingMembership'

describe('founding membership client', () => {
  it('loads only the authenticated user membership row', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: { entitlement_type: 'founding_lifetime', granted_at: '2026-12-02T00:00:00Z' }, error: null })
    const query = { select: vi.fn(() => ({ maybeSingle })) }
    mocks.from.mockReturnValue(query)

    const result = await loadFoundingMembership()

    expect(mocks.from).toHaveBeenCalledWith('founding_entitlements')
    expect(query.select).toHaveBeenCalledWith('entitlement_type, granted_at')
    expect(result.membership?.entitlement_type).toBe('founding_lifetime')
  })

  it('normalizes the aggregate RPC response without exposing user records', async () => {
    mocks.rpc.mockResolvedValue({ data: [{ enrollment_open: true, remaining_slots: 100 }], error: null })

    const result = await loadFoundingProgramStatus()

    expect(mocks.rpc).toHaveBeenCalledWith('get_founding_program_status')
    expect(result.status).toEqual({ enrollment_open: true, remaining_slots: 100 })
  })

  it('returns an error without throwing when membership access is unavailable', async () => {
    const error = new Error('RLS denied')
    mocks.from.mockReturnValue({ select: vi.fn(() => ({ maybeSingle: vi.fn().mockResolvedValue({ data: null, error }) })) })

    const result = await loadFoundingMembership()

    expect(result.membership).toBeNull()
    expect(result.error).toBe(error)
  })
})
