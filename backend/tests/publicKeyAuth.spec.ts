import { describe, it, expect, beforeAll } from 'vitest'
import express from 'express'
import request from 'supertest'
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair, type JWTVerifyGetKey } from 'jose'
import { publicKeyAuth, verifiedUserId } from '../src/middleware/publicKeyAuth'
import { frontendApiUrl, DEMO_PUBLISHABLE_KEY } from '../src/clerkConfig'

// Checks the sign-in path used when no Clerk secret key is set. A key pair made here stands in
// for the Clerk instance's signing key, so no network is needed.
const issuer = 'https://example.clerk.accounts.dev'
let privateKey: CryptoKey
let otherPrivateKey: CryptoKey
let getKey: JWTVerifyGetKey

beforeAll(async () => {
  const pair = await generateKeyPair('RS256')
  privateKey = pair.privateKey as CryptoKey
  otherPrivateKey = (await generateKeyPair('RS256')).privateKey as CryptoKey
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: 'test-key', alg: 'RS256' }
  getKey = createLocalJWKSet({ keys: [jwk] })
})

function token(opts: { key?: CryptoKey; iss?: string; exp?: string | number; sub?: string } = {}) {
  return new SignJWT({ sts: 'active' })
    .setProtectedHeader({ alg: 'RS256', kid: 'test-key' })
    .setSubject(opts.sub ?? 'user_123')
    .setIssuer(opts.iss ?? issuer)
    .setIssuedAt()
    .setExpirationTime(opts.exp ?? '1m')
    .sign(opts.key ?? privateKey)
}

function testApp() {
  const app = express()
  app.use(publicKeyAuth(getKey, issuer))
  app.get('/whoami', (req, res) => res.json({ userId: verifiedUserId(req) }))
  return app
}

const whoami = (authorization?: string) => {
  const req = request(testApp()).get('/whoami')
  return authorization ? req.set('Authorization', authorization) : req
}

describe('publicKeyAuth (no secret key)', () => {
  it('signs the request in as the token subject', async () => {
    const res = await whoami(`Bearer ${await token()}`)
    expect(res.body.userId).toBe('user_123')
  })

  it('treats a request without a token as signed out', async () => {
    expect((await whoami()).body.userId).toBeNull()
  })

  it('rejects a token signed with another key', async () => {
    const res = await whoami(`Bearer ${await token({ key: otherPrivateKey })}`)
    expect(res.body.userId).toBeNull()
  })

  it('rejects an expired token', async () => {
    const res = await whoami(`Bearer ${await token({ exp: Math.floor(Date.now() / 1000) - 60 })}`)
    expect(res.body.userId).toBeNull()
  })

  it('rejects a token from another Clerk instance', async () => {
    const res = await whoami(`Bearer ${await token({ iss: 'https://other.clerk.accounts.dev' })}`)
    expect(res.body.userId).toBeNull()
  })

  it('rejects garbage', async () => {
    expect((await whoami('Bearer not-a-jwt')).body.userId).toBeNull()
  })
})

describe('frontendApiUrl', () => {
  it('reads the Frontend API host from the committed publishable key', () => {
    expect(frontendApiUrl(DEMO_PUBLISHABLE_KEY)).toBe('https://true-egret-87.clerk.accounts.dev')
  })

  it('refuses something that is not a publishable key', () => {
    expect(() => frontendApiUrl('sk_test_abc')).toThrow()
  })
})
