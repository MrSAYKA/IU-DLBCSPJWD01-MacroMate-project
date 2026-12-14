import { describe, it, expect } from 'vitest'
import { DEMO_PUBLISHABLE_KEY, isValidPublishableKey, resolvePublishableKey } from '../utils/clerkKey'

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

describe('resolvePublishableKey', () => {
  it('falls back to the demo key when no key is configured', () => {
    expect(resolvePublishableKey(undefined)).toBe(DEMO_PUBLISHABLE_KEY)
    expect(resolvePublishableKey('')).toBe(DEMO_PUBLISHABLE_KEY)
    expect(resolvePublishableKey('   ')).toBe(DEMO_PUBLISHABLE_KEY)
    expect(isValidPublishableKey(DEMO_PUBLISHABLE_KEY)).toBe(true)
  })

  it('keeps a configured key, even an invalid one, so the setup screen can flag it', () => {
    expect(resolvePublishableKey('pk_live_abc123')).toBe('pk_live_abc123')
    expect(resolvePublishableKey('sk_test_abc123')).toBe('sk_test_abc123')
  })
})
