import { Request, RequestHandler } from 'express'
import { getAuth } from '@clerk/express'
import { hasSecretKey } from '../clerkConfig'
import { verifiedUserId } from './publicKeyAuth'

// The signed-in Clerk user id for this request, or null.
//
// Clerk marks a session "pending" while the user still has a session task to finish, e.g.
// "choose an organization" when a Clerk instance has Organizations with membership required.
// By default getAuth() treats pending sessions as signed out. MacroMate has no organizations,
// so such a task can never be completed in the app and every API call would fail with 401.
// The token is still valid and identifies the user, so pending sessions are accepted here.
// This keeps the app working whatever the Clerk instance's organization settings are.
// Without a secret key the user id comes from publicKeyAuth instead (see app.ts).
export function currentUserId(req: Request): string | null {
  if (!hasSecretKey()) return verifiedUserId(req)
  return getAuth(req, { treatPendingAsSignedOut: false }).userId ?? null
}

// Clerk's requireAuth() redirects signed-out requests, which suits pages but not a JSON API:
// fetch follows the redirect and the browser gets HTML back. Answer with 401 JSON instead.
// Routes behind this middleware can rely on currentUserId(req) returning a user id.
export const requireUser: RequestHandler = (req, res, next) => {
  if (!currentUserId(req)) {
    res.status(401).json({ error: 'Not signed in' })
    return
  }
  next()
}
