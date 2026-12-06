import { describe, expect, it } from 'vitest'
import { getLegalHref, getLegalReturnPath, legalRoutes, publicLegalPaths } from '../src/legalRoutes'

describe('public legal routes', () => {
  it('keeps all legal pages unauthenticated and addressable', () => {
    expect(legalRoutes).toEqual({ privacy: '/privacy', terms: '/terms', founding: '/founding-terms' })
    expect(publicLegalPaths).toEqual(['/privacy', '/terms', '/founding-terms'])
  })

  it('preserves valid application context and applies safe defaults', () => {
    expect(getLegalHref('/privacy', '/settings')).toBe('/privacy?from=%2Fsettings')
    expect(getLegalHref('/terms', '/not-an-application-route')).toBe('/terms')
    expect(getLegalReturnPath('?from=%2Fhelp', false)).toBe('/help')
    expect(getLegalReturnPath('', true)).toBe('/dashboard')
    expect(getLegalReturnPath('', false)).toBe('/')
    expect(getLegalReturnPath('?from=%2Fnot-valid', true)).toBe('/dashboard')
  })
})
