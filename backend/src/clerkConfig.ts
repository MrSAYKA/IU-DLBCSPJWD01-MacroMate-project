// Clerk settings for the API.
//
// The publishable key below belongs to the project's Clerk development instance. Publishable keys
// are public by design (every browser that opens the site receives it), so committing it is safe.
// It lets anyone who clones the repository run the app with no Clerk account and no .env file.
// The secret key is NOT committed: without it the API checks session tokens against the
// instance's public signing keys instead (see middleware/publicKeyAuth.ts).
export const DEMO_PUBLISHABLE_KEY = 'pk_test_dHJ1ZS1lZ3JldC04Ny5jbGVyay5hY2NvdW50cy5kZXYk'

export function publishableKey(): string {
  return process.env.CLERK_PUBLISHABLE_KEY || DEMO_PUBLISHABLE_KEY
}

// With a secret key the API uses Clerk's own middleware; without one it verifies tokens itself
export function hasSecretKey(): boolean {
  return !!process.env.CLERK_SECRET_KEY
}

// A publishable key is `pk_test_` or `pk_live_` followed by the base64 of "<frontend api host>$".
// Returns the Frontend API URL, e.g. https://true-egret-87.clerk.accounts.dev
export function frontendApiUrl(key: string): string {
  const match = /^pk_(test|live)_(.+)$/.exec(key)
  if (!match) throw new Error('CLERK_PUBLISHABLE_KEY is not a valid Clerk publishable key')
  const host = Buffer.from(match[2], 'base64').toString('utf8').replace(/\$$/, '')
  if (!/^[a-z0-9.-]+$/i.test(host)) throw new Error('CLERK_PUBLISHABLE_KEY is not a valid Clerk publishable key')
  return `https://${host}`
}
