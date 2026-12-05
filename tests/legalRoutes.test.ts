import { describe, expect, it } from 'vitest'
import { legalRoutes, publicLegalPaths } from '../src/legalRoutes'

describe('public legal routes', () => {
  it('keeps all legal pages unauthenticated and addressable', () => {
    expect(legalRoutes).toEqual({ privacy: '/privacy', terms: '/terms', founding: '/founding-terms' })
    expect(publicLegalPaths).toEqual(['/privacy', '/terms', '/founding-terms'])
  })
})
