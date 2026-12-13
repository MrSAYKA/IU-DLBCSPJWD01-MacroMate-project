import { describe, it, expect, beforeEach } from 'vitest'
import { asUser, resetDb, db } from './helpers'

const alice = asUser('user_alice')
const bob = asUser('user_bob')

describe('GET /api/goals', () => {
  beforeEach(resetDb)

  it('returns nulls when the user has not saved goals yet', async () => {
    const res = await alice.get('/api/goals')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ calories: null, protein: null, carbs: null, fat: null })
  })
})

describe('PUT /api/goals', () => {
  beforeEach(resetDb)

  it('saves goals on the first save', async () => {
    const res = await alice.put('/api/goals').send({ calories: 2200, protein: 160, carbs: 220, fat: 75 })

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ success: true })
    expect((await alice.get('/api/goals')).body).toEqual({ calories: 2200, protein: 160, carbs: 220, fat: 75 })
  })

  it('updates the existing row on later saves instead of adding another', async () => {
    await alice.put('/api/goals').send({ calories: 2200, protein: 160, carbs: 220, fat: 75 })
    await alice.put('/api/goals').send({ calories: 1800, protein: 140, carbs: 150, fat: 60 })

    expect((await alice.get('/api/goals')).body).toEqual({ calories: 1800, protein: 140, carbs: 150, fat: 60 })
    expect(db.prepare("SELECT COUNT(*) AS n FROM goals WHERE user_id = 'user_alice'").get()).toEqual({ n: 1 })
  })

  it('saves a goal that is left out as null', async () => {
    await alice.put('/api/goals').send({ calories: 2000, protein: 150, carbs: 200, fat: 70 })
    await alice.put('/api/goals').send({ calories: 2000 })

    expect((await alice.get('/api/goals')).body).toEqual({ calories: 2000, protein: null, carbs: null, fat: null })
  })

  it("does not change another user's goals", async () => {
    await bob.put('/api/goals').send({ calories: 3000, protein: 200, carbs: 300, fat: 100 })
    await alice.put('/api/goals').send({ calories: 1800, protein: 140, carbs: 150, fat: 60 })

    expect((await bob.get('/api/goals')).body).toEqual({ calories: 3000, protein: 200, carbs: 300, fat: 100 })
  })
})

describe('PUT /api/goals input checks', () => {
  beforeEach(resetDb)

  it('answers 400 when the request has no JSON body', async () => {
    const res = await alice.put('/api/goals')

    expect(res.status).toBe(400)
    expect(res.body.error).toBeTruthy()
  })

  it.each([
    ['a negative goal', { calories: -5 }],
    ['text instead of a number', { protein: 'lots' }],
    ['a number sent as text', { carbs: '200' }],
    ['a boolean', { fat: true }],
  ])('rejects %s and keeps the saved goals', async (_case, body) => {
    await alice.put('/api/goals').send({ calories: 2000, protein: 150, carbs: 200, fat: 70 })

    const res = await alice.put('/api/goals').send({ calories: 2000, protein: 150, carbs: 200, fat: 70, ...body })

    expect(res.status).toBe(400)
    expect((await alice.get('/api/goals')).body).toEqual({ calories: 2000, protein: 150, carbs: 200, fat: 70 })
  })

  it('accepts 0 and null', async () => {
    const res = await alice.put('/api/goals').send({ calories: 0, protein: null, carbs: 0, fat: null })

    expect(res.status).toBe(200)
  })
})
