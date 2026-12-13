import { describe, it, expect, beforeEach } from 'vitest'
import { asUser, resetDb, db } from './helpers'

const alice = asUser('user_alice')
const bob = asUser('user_bob')

const breakfast = { meal_type: 'breakfast', food_name: 'Oatmeal', calories: 150, protein: 5, carbs: 27, fat: 3, quantity: 1, unit: '1 cup' }
const lunch = { meal_type: 'lunch', food_name: 'Chicken Breast', calories: 250, protein: 47, carbs: 0, fat: 5, quantity: 2, unit: '150g' }

// Creates a plan through the API and returns its id
async function createPlan(user: ReturnType<typeof asUser>, name = 'My plan', items: object[] = [breakfast, lunch]) {
  const res = await user.post('/api/meal-plans').send({ name, items })
  expect(res.status).toBe(201)
  return Number(res.body.id)
}

const count = (table: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n

describe('POST /api/meal-plans', () => {
  beforeEach(resetDb)

  it('saves the plan with all its items', async () => {
    const id = await createPlan(alice)

    expect(db.prepare('SELECT user_id, name FROM meal_plans WHERE id = ?').get(id)).toEqual({ user_id: 'user_alice', name: 'My plan' })
    const items = db.prepare('SELECT meal_type, food_name, quantity FROM meal_plan_items WHERE meal_plan_id = ? ORDER BY id').all(id)
    expect(items).toEqual([
      { meal_type: 'breakfast', food_name: 'Oatmeal', quantity: 1 },
      { meal_type: 'lunch', food_name: 'Chicken Breast', quantity: 2 },
    ])
  })

  it('defaults item quantity to 1, unit to serving and missing macros to null', async () => {
    const id = await createPlan(alice, 'Plain', [{ meal_type: 'snack', food_name: 'Apple' }])

    const item = db.prepare('SELECT * FROM meal_plan_items WHERE meal_plan_id = ?').get(id)
    expect(item).toMatchObject({ quantity: 1, unit: 'serving', calories: null, protein: null, carbs: null, fat: null })
  })

  it.each([
    ['the name is missing', { items: [breakfast] }],
    ['the name is empty', { name: '', items: [breakfast] }],
    ['items are missing', { name: 'Empty' }],
    ['there are no items', { name: 'Empty', items: [] }],
  ])('rejects the plan when %s and saves nothing', async (_case, body) => {
    const res = await alice.post('/api/meal-plans').send(body)

    expect(res.status).toBe(400)
    expect(count('meal_plans')).toBe(0)
  })
})

describe('GET /api/meal-plans', () => {
  beforeEach(resetDb)

  it("returns the user's plans with their items, newest first", async () => {
    const older = await createPlan(alice, 'Older', [breakfast])
    const newer = await createPlan(alice, 'Newer', [breakfast, lunch])
    await createPlan(bob, "Bob's plan")
    // Both were created in the same second; set the times so the order is certain
    db.prepare('UPDATE meal_plans SET created_at = ? WHERE id = ?').run('2026-12-01 10:00:00', older)
    db.prepare('UPDATE meal_plans SET created_at = ? WHERE id = ?').run('2026-12-08 10:00:00', newer)

    const res = await alice.get('/api/meal-plans')

    expect(res.status).toBe(200)
    expect(res.body.plans.map((p: { name: string }) => p.name)).toEqual(['Newer', 'Older'])
    expect(res.body.plans[0].items).toHaveLength(2)
    expect(res.body.plans[0].items[1]).toMatchObject({ food_name: 'Chicken Breast', calories: 250, quantity: 2, unit: '150g' })
    expect(res.body.plans[1].items).toHaveLength(1)
  })

  it('returns an empty list when the user has no plans', async () => {
    await createPlan(bob)

    const res = await alice.get('/api/meal-plans')

    expect(res.body).toEqual({ plans: [] })
  })
})

describe('DELETE /api/meal-plans/:id', () => {
  beforeEach(resetDb)

  it('deletes the plan and its items', async () => {
    const id = await createPlan(alice)
    const kept = await createPlan(alice, 'Kept', [breakfast])

    const res = await alice.delete(`/api/meal-plans/${id}`)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ success: true })
    expect(db.prepare('SELECT id FROM meal_plans').all()).toEqual([{ id: kept }])
    expect(count('meal_plan_items')).toBe(1)
  })

  it("answers 404 and keeps the plan when someone else tries to delete it", async () => {
    const id = await createPlan(alice)

    const res = await bob.delete(`/api/meal-plans/${id}`)

    expect(res.status).toBe(404)
    expect(count('meal_plans')).toBe(1)
    expect(count('meal_plan_items')).toBe(2)
  })

  it('answers 404 for an id that does not exist', async () => {
    expect((await alice.delete('/api/meal-plans/9999')).status).toBe(404)
  })
})

describe('POST /api/meal-plans/:id/log', () => {
  beforeEach(resetDb)

  it('copies every item into the food log at noon on the given day', async () => {
    const id = await createPlan(alice)

    const res = await alice.post(`/api/meal-plans/${id}/log`).send({ date: '2026-12-09' })

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ success: true, count: 2 })
    const logs = db.prepare('SELECT user_id, food_name, calories, quantity, unit, logged_at FROM food_logs ORDER BY id').all()
    expect(logs).toEqual([
      { user_id: 'user_alice', food_name: 'Oatmeal', calories: 150, quantity: 1, unit: '1 cup', logged_at: '2026-12-09 12:00:00' },
      { user_id: 'user_alice', food_name: 'Chicken Breast', calories: 250, quantity: 2, unit: '150g', logged_at: '2026-12-09 12:00:00' },
    ])
  })

  it('shows up in the day summary afterwards', async () => {
    const id = await createPlan(alice)
    await alice.post(`/api/meal-plans/${id}/log`).send({ date: '2026-12-09' })

    const res = await alice.get('/api/logs/summary?date=2026-12-09')

    // 150 * 1 + 250 * 2
    expect(res.body.calories).toBe(650)
  })

  // The server can't know the user's local day, so it no longer guesses one in UTC
  it('answers 400 and logs nothing when no date is sent', async () => {
    const id = await createPlan(alice)

    const res = await alice.post(`/api/meal-plans/${id}/log`)

    expect(res.status).toBe(400)
    expect(count('food_logs')).toBe(0)
  })

  it.each(['09.12.2026', '2026-12-09 12:00:00', 'today', '2026-02-30'])('rejects a date in the wrong format (%s)', async (date) => {
    const id = await createPlan(alice)

    const res = await alice.post(`/api/meal-plans/${id}/log`).send({ date })

    expect(res.status).toBe(400)
    expect(count('food_logs')).toBe(0)
  })

  it("answers 404 and logs nothing for someone else's plan", async () => {
    const id = await createPlan(alice)

    const res = await bob.post(`/api/meal-plans/${id}/log`).send({ date: '2026-12-09' })

    expect(res.status).toBe(404)
    expect(count('food_logs')).toBe(0)
  })
})

describe('POST /api/meal-plans item checks', () => {
  beforeEach(resetDb)

  it('answers 400 when the request has no JSON body', async () => {
    expect((await alice.post('/api/meal-plans')).status).toBe(400)
  })

  it.each([
    ['has no food_name', { meal_type: 'lunch' }],
    ['has a blank food_name', { meal_type: 'lunch', food_name: '  ' }],
    ['has no meal_type', { food_name: 'Apple' }],
    ['has an unknown meal_type', { meal_type: 'brunch', food_name: 'Apple' }],
    ['has a negative macro', { meal_type: 'lunch', food_name: 'Apple', fat: -2 }],
    ['has a quantity of 0', { meal_type: 'lunch', food_name: 'Apple', quantity: 0 }],
    ['is not an object', 'Apple'],
  ])('answers 400 and saves nothing when an item %s', async (_case, badItem) => {
    const res = await alice.post('/api/meal-plans').send({ name: 'Plan', items: [breakfast, badItem] })

    expect(res.status).toBe(400)
    expect(res.body.error).toBeTruthy()
    expect(count('meal_plans')).toBe(0)
    expect(count('meal_plan_items')).toBe(0)
  })

  it('rejects a name that is not text', async () => {
    expect((await alice.post('/api/meal-plans').send({ name: 42, items: [breakfast] })).status).toBe(400)
  })
})
