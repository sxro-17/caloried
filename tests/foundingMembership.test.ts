import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(),
  user: null as { id: string } | null,
}))

vi.mock('../src/supabaseClient', () => ({ supabase: mocks }))
vi.mock('../src/auth/useAuth', () => ({ useAuth: () => ({ user: mocks.user }) }))

import { createElement } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { loadFoundingMembership, loadFoundingProgramStatus, loadMyFoundingMembershipStatus } from '../src/foundingMembership'
import FoundingMemberSection, { FoundingDashboardPromotion } from '../src/FoundingMemberSection'

describe('founding membership client', () => {
  beforeEach(() => {
    mocks.user = null
    vi.clearAllMocks()
  })

  it('keeps the Dashboard promotion visible during closed enrollment', async () => {
    mocks.rpc.mockResolvedValue({ data: [{ enrollment_open: false, remaining_slots: 0 }], error: null })

    render(createElement(FoundingDashboardPromotion))

    await waitFor(() => expect(screen.getByText('Coming soon. 100 members. Lifetime premium access.')).toBeTruthy())
    expect(screen.getByRole('link', { name: /discover your benefits/i }).getAttribute('href')).toBe('/profile#founding-100')
  })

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

  it('loads the caller-bound membership status RPC without a user id', async () => {
    mocks.rpc.mockResolvedValue({ data: [{ status: 'pending', reason: 'awaiting_allocation' }], error: null })

    const result = await loadMyFoundingMembershipStatus()

    expect(mocks.rpc).toHaveBeenCalledWith('get_my_founding_membership_status')
    expect(result.status).toEqual({ status: 'pending', reason: 'awaiting_allocation' })
  })

  it.each([
    ['confirmed', "You're officially a Founding Member!"],
    ['pending', "You're being considered!"],
    ['not_member', "You're part of Calorie’d."],
    ['unresolved', 'Membership status is unavailable.'],
  ] as const)('renders the %s authoritative status card', async (status, heading) => {
    mocks.user = { id: 'caller-id' }
    mocks.rpc.mockImplementation((name: string) => {
      if (name === 'get_founding_program_status') return Promise.resolve({ data: [{ enrollment_open: true, remaining_slots: 12 }], error: null })
      return Promise.resolve({ data: [{ status, reason: null }], error: null })
    })

    render(createElement(FoundingMemberSection))

    await waitFor(() => expect(screen.getByRole('heading', { name: heading })).toBeTruthy())
  })

  it('renders a guest enrollment CTA only when enrollment is open with availability', async () => {
    mocks.rpc.mockResolvedValue({ data: [{ enrollment_open: true, remaining_slots: 1 }], error: null })

    render(createElement(FoundingMemberSection))

    const button = await screen.findByRole('link', { name: 'Join the Founding 100' })
    expect(button.getAttribute('href')).toBe('/signup')
  })

  it('renders an unavailable card when the program status cannot be loaded', async () => {
    mocks.user = { id: 'caller-id' }
    mocks.rpc.mockRejectedValue(new Error('network unavailable'))

    render(createElement(FoundingMemberSection))

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Membership status is unavailable.' })).toBeTruthy())
  })
})
