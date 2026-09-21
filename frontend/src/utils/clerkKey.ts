// Clerk publishable keys look like `pk_test_...` (development) or `pk_live_...` (production).
// Secret keys (`sk_...`) must never be used in the browser, so they are rejected here too.
export function isValidPublishableKey(key: unknown): key is string {
  return typeof key === 'string' && /^pk_(test|live)_\S+$/.test(key)
}
