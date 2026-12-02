import { describe, expect, it } from 'vitest'
import { requireCount, runSetupOperation } from './foundingMembership.concurrency.test'

describe('Founding 100 concurrency setup response handling', () => {
  it('preserves the complete Supabase response for head count queries', async () => {
    const response = await runSetupOperation('mock head count', async () => ({
      data: null,
      error: null,
      count: 0,
    }))

    expect(response.data).toBeNull()
    expect(requireCount('Mock entitlement state', response)).toBe(0)
  })

  it('fails explicitly when an exact count is missing', () => {
    expect(() => requireCount('Mock entitlement state', { data: null, error: null, count: null }))
      .toThrow('Mock entitlement state did not return an exact numeric count.')
  })
})
