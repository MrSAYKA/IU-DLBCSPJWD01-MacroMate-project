import { describe, it, expect } from 'vitest'
import { isValidPublishableKey } from '../utils/clerkKey'

describe('isValidPublishableKey', () => {
  it('accepts development and production publishable keys', () => {
    expect(isValidPublishableKey('pk_test_abc123')).toBe(true)
    expect(isValidPublishableKey('pk_live_abc123')).toBe(true)
  })

  it('rejects missing or empty values', () => {
    expect(isValidPublishableKey(undefined)).toBe(false)
    expect(isValidPublishableKey('')).toBe(false)
  })

  it('rejects secret keys and unrelated strings', () => {
    expect(isValidPublishableKey('sk_test_abc123')).toBe(false)
    expect(isValidPublishableKey('pk_test_')).toBe(false)
    expect(isValidPublishableKey('not-a-key')).toBe(false)
  })
})
