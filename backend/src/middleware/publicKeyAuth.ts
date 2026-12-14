import { Request, RequestHandler } from 'express'
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose'

// Sign-in check for when no Clerk secret key is configured (e.g. a fresh clone).
//
// Clerk session tokens are JWTs signed with the instance's private key. The matching public keys
// are published at <Frontend API>/.well-known/jwks.json, so the API can check a token's signature
// and expiry without the secret key. The user id is the token's `sub` claim.
//
// Sessions with a pending task are accepted, as in requireUser.ts.

const userIds = new WeakMap<Request, string>()

// The user id this middleware verified for the request, or null
export function verifiedUserId(req: Request): string | null {
  return userIds.get(req) ?? null
}

export function jwksFromFrontendApi(frontendApi: string): JWTVerifyGetKey {
  return createRemoteJWKSet(new URL('/.well-known/jwks.json', frontendApi))
}

export function publicKeyAuth(getKey: JWTVerifyGetKey, issuer: string): RequestHandler {
  return async (req, _res, next) => {
    const header = req.headers.authorization
    const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : ''
    if (token) {
      try {
        const { payload } = await jwtVerify(token, getKey, {
          issuer,
          algorithms: ['RS256'],
          clockTolerance: 5, // seconds, for small clock differences
        })
        if (typeof payload.sub === 'string' && payload.sub) userIds.set(req, payload.sub)
      } catch {
        // Invalid, expired or foreign token: the request is treated as signed out
      }
    }
    next()
  }
}
