// Publishable key of the project's Clerk development instance. Publishable keys are public by
// design (every visitor's browser receives it), so it is safe to commit. It is used when
// VITE_CLERK_PUBLISHABLE_KEY isn't set, so a fresh clone or a deploy works with no .env file.
// Keep it in step with DEMO_PUBLISHABLE_KEY in backend/src/clerkConfig.ts.
export const DEMO_PUBLISHABLE_KEY = 'pk_test_dHJ1ZS1lZ3JldC04Ny5jbGVyay5hY2NvdW50cy5kZXYk'

// Clerk publishable keys look like `pk_test_...` (development) or `pk_live_...` (production).
// Secret keys (`sk_...`) must never be used in the browser, so they are rejected here too.
export function isValidPublishableKey(key: unknown): key is string {
  return typeof key === 'string' && /^pk_(test|live)_\S+$/.test(key)
}

// The configured key, or the demo key when none is set. A key that is set but wrong is returned
// as is, so the app shows the setup screen instead of silently using another Clerk instance.
export function resolvePublishableKey(configured: unknown): unknown {
  if (configured === undefined || configured === null) return DEMO_PUBLISHABLE_KEY
  if (typeof configured === 'string' && configured.trim() === '') return DEMO_PUBLISHABLE_KEY
  return configured
}
