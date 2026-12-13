import { vi } from 'vitest'
import type { Request } from 'express'

// Replaces Clerk for every test, so no keys or network are needed.
// A request is signed in as the user named in the x-test-user header, and signed out without it.
// Use asUser() from ./helpers to set the header.
vi.mock('@clerk/express', () => ({
  clerkMiddleware: () => (_req: unknown, _res: unknown, next: () => void) => next(),
  getAuth: (req: Request) => ({ userId: (req.headers['x-test-user'] as string | undefined) ?? null }),
}))
