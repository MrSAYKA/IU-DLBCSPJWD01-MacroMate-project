import { describe, it, expect, beforeEach } from 'vitest'
import { asUser, signedOut, resetDb, db } from './helpers'

// Checks the test setup itself: in-memory database, fake Clerk sign-in, and the 401 guard

describe('test setup', () => {
  beforeEach(resetDb)

  it('uses an in-memory database, not app.db', () => {
    expect(db.name).toBe(':memory:')
  })

  it('answers signed-out requests to protected routes with 401 JSON', async () => {
    for (const path of ['/api/goals', '/api/logs', '/api/meal-plans']) {
      const res = await signedOut().get(path)
      expect(res.status).toBe(401)
      expect(res.body).toEqual({ error: 'Not signed in' })
    }
  })

  it('lets a signed-in user through and keeps users apart', async () => {
    await asUser('user_a').put('/api/goals').send({ calories: 2000, protein: 150, carbs: 200, fat: 70 })

    const own = await asUser('user_a').get('/api/goals')
    expect(own.status).toBe(200)
    expect(own.body).toEqual({ calories: 2000, protein: 150, carbs: 200, fat: 70 })

    const other = await asUser('user_b').get('/api/goals')
    expect(other.body).toEqual({ calories: null, protein: null, carbs: null, fat: null })
  })
})
