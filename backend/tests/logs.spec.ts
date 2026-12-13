import { describe, it, expect, beforeEach } from 'vitest'
import { asUser, resetDb, db } from './helpers'

const alice = asUser('user_alice')
const bob = asUser('user_bob')

// Adds an entry through the API and returns its id
async function addLog(user: ReturnType<typeof asUser>, entry: Record<string, unknown>) {
  const res = await user.post('/api/logs').send(entry)
  expect(res.status).toBe(201)
  return Number(res.body.id)
}

describe('POST /api/logs', () => {
  beforeEach(resetDb)

  it('saves an entry and returns its id', async () => {
    const res = await alice.post('/api/logs').send({
      food_name: 'Oatmeal',
      calories: 150,
      protein: 5,
      carbs: 27,
      fat: 3,
      quantity: 1,
      unit: '100g',
      logged_at: '2026-12-09 08:30:00',
    })

    expect(res.status).toBe(201)
    const row = db.prepare('SELECT * FROM food_logs WHERE id = ?').get(res.body.id)
    expect(row).toMatchObject({
      user_id: 'user_alice',
      food_name: 'Oatmeal',
      calories: 150,
      quantity: 1,
      unit: '100g',
      logged_at: '2026-12-09 08:30:00',
    })
  })

  it('defaults quantity to 1, unit to serving and missing macros to null', async () => {
    const id = await addLog(alice, { food_name: 'Apple', logged_at: '2026-12-09 10:00:00' })

    const row = db.prepare('SELECT * FROM food_logs WHERE id = ?').get(id)
    expect(row).toMatchObject({ quantity: 1, unit: 'serving', calories: null, protein: null, carbs: null, fat: null })
  })

  it('stamps the entry with the current time when logged_at is left out', async () => {
    const id = await addLog(alice, { food_name: 'Apple' })

    const row = db.prepare('SELECT logged_at FROM food_logs WHERE id = ?').get(id) as { logged_at: string }
    expect(row.logged_at).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
  })

  it('rejects an entry without food_name', async () => {
    const res = await alice.post('/api/logs').send({ calories: 100 })

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/food_name/)
  })

  it.each(['2026-12-09', '2026-12-09T08:30:00', '09.12.2026 08:30:00', 'yesterday'])(
    'rejects logged_at in the wrong format (%s)',
    async (loggedAt) => {
      const res = await alice.post('/api/logs').send({ food_name: 'Apple', logged_at: loggedAt })

      expect(res.status).toBe(400)
      expect(res.body.error).toMatch(/logged_at/)
    },
  )
})

describe('GET /api/logs', () => {
  beforeEach(resetDb)

  it("returns only the user's entries for the requested day, oldest first", async () => {
    await addLog(alice, { food_name: 'Dinner', logged_at: '2026-12-09 19:00:00' })
    await addLog(alice, { food_name: 'Breakfast', logged_at: '2026-12-09 08:00:00' })
    await addLog(alice, { food_name: 'Yesterday', logged_at: '2026-12-08 23:59:59' })
    await addLog(alice, { food_name: 'Tomorrow', logged_at: '2026-12-10 00:00:00' })
    await addLog(bob, { food_name: "Bob's lunch", logged_at: '2026-12-09 12:00:00' })

    const res = await alice.get('/api/logs?date=2026-12-09')

    expect(res.status).toBe(200)
    expect(res.body.logs.map((l: { food_name: string }) => l.food_name)).toEqual(['Breakfast', 'Dinner'])
  })

  it('returns an empty list for a day with nothing logged', async () => {
    const res = await alice.get('/api/logs?date=2026-01-01')

    expect(res.body).toEqual({ logs: [] })
  })
})

describe('GET /api/logs/summary', () => {
  beforeEach(resetDb)

  it('adds up macros times quantity for the day', async () => {
    await addLog(alice, { food_name: 'Egg', calories: 70, protein: 6, carbs: 0.5, fat: 5, quantity: 2, logged_at: '2026-12-09 08:00:00' })
    await addLog(alice, { food_name: 'Toast', calories: 80, protein: 3, carbs: 15, fat: 1, quantity: 1, logged_at: '2026-12-09 08:05:00' })
    await addLog(alice, { food_name: 'Other day', calories: 999, protein: 99, carbs: 99, fat: 99, logged_at: '2026-12-08 08:00:00' })
    await addLog(bob, { food_name: 'Bob', calories: 500, protein: 50, carbs: 50, fat: 50, logged_at: '2026-12-09 08:00:00' })

    const res = await alice.get('/api/logs/summary?date=2026-12-09')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ calories: 220, protein: 15, carbs: 16, fat: 11 })
  })

  it('treats missing macros as zero', async () => {
    await addLog(alice, { food_name: 'Water', logged_at: '2026-12-09 09:00:00' })
    await addLog(alice, { food_name: 'Apple', calories: 52, logged_at: '2026-12-09 10:00:00' })

    const res = await alice.get('/api/logs/summary?date=2026-12-09')

    expect(res.body).toEqual({ calories: 52, protein: 0, carbs: 0, fat: 0 })
  })

  it('returns zeros for a day with nothing logged', async () => {
    const res = await alice.get('/api/logs/summary?date=2026-12-09')

    expect(res.body).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 })
  })
})

describe('GET /api/logs/history', () => {
  beforeEach(resetDb)

  it('returns one total per logged day in the range, oldest first, both ends included', async () => {
    await addLog(alice, { food_name: 'Before', calories: 1, logged_at: '2026-12-02 12:00:00' })
    await addLog(alice, { food_name: 'First day', calories: 100, protein: 10, logged_at: '2026-12-03 08:00:00' })
    await addLog(alice, { food_name: 'Last day a', calories: 200, quantity: 2, logged_at: '2026-12-09 08:00:00' })
    await addLog(alice, { food_name: 'Last day b', calories: 50, logged_at: '2026-12-09 20:00:00' })
    await addLog(alice, { food_name: 'After', calories: 1, logged_at: '2026-12-10 00:00:00' })
    await addLog(bob, { food_name: 'Bob', calories: 700, logged_at: '2026-12-05 12:00:00' })

    const res = await alice.get('/api/logs/history?from=2026-12-03&to=2026-12-09')

    expect(res.status).toBe(200)
    expect(res.body.days).toEqual([
      { date: '2026-12-03', calories: 100, protein: 10, carbs: 0, fat: 0 },
      { date: '2026-12-09', calories: 450, protein: 0, carbs: 0, fat: 0 },
    ])
  })

  it('accepts a single-day range and a range of 92 days (91 days apart)', async () => {
    expect((await alice.get('/api/logs/history?from=2026-12-09&to=2026-12-09')).status).toBe(200)
    expect((await alice.get('/api/logs/history?from=2026-09-09&to=2026-12-09')).status).toBe(200)
  })

  it.each([
    ['from is missing', 'to=2026-12-09'],
    ['to is missing', 'from=2026-12-03'],
    ['a date is in the wrong format', 'from=03.12.2026&to=2026-12-09'],
    ['the range is reversed', 'from=2026-12-09&to=2026-12-03'],
    ['the dates are 92 days apart', 'from=2026-09-08&to=2026-12-09'],
  ])('rejects the request when %s', async (_case, query) => {
    const res = await alice.get(`/api/logs/history?${query}`)

    expect(res.status).toBe(400)
    expect(res.body.error).toBeTruthy()
  })
})

describe('DELETE /api/logs/:id', () => {
  beforeEach(resetDb)

  it("deletes the user's own entry", async () => {
    const id = await addLog(alice, { food_name: 'Apple', logged_at: '2026-12-09 10:00:00' })

    const res = await alice.delete(`/api/logs/${id}`)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ success: true })
    expect(db.prepare('SELECT COUNT(*) AS n FROM food_logs').get()).toEqual({ n: 0 })
  })

  it("answers 404 and keeps the entry when someone else tries to delete it", async () => {
    const id = await addLog(alice, { food_name: 'Apple', logged_at: '2026-12-09 10:00:00' })

    const res = await bob.delete(`/api/logs/${id}`)

    expect(res.status).toBe(404)
    expect(db.prepare('SELECT COUNT(*) AS n FROM food_logs').get()).toEqual({ n: 1 })
  })

  it('answers 404 for an id that does not exist', async () => {
    const res = await alice.delete('/api/logs/9999')

    expect(res.status).toBe(404)
  })
})

describe('/api/logs input checks', () => {
  beforeEach(resetDb)

  it('POST answers 400 when the request has no JSON body', async () => {
    const res = await alice.post('/api/logs')

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/food_name/)
  })

  it.each([
    ['a blank food_name', { food_name: '   ' }],
    ['a negative macro', { food_name: 'Apple', calories: -1 }],
    ['a macro sent as text', { food_name: 'Apple', protein: '5' }],
    ['a quantity of 0', { food_name: 'Apple', quantity: 0 }],
    ['a day that does not exist', { food_name: 'Apple', logged_at: '2026-02-30 08:00:00' }],
    ['a time that does not exist', { food_name: 'Apple', logged_at: '2026-12-09 25:00:00' }],
  ])('POST rejects %s and saves nothing', async (_case, body) => {
    const res = await alice.post('/api/logs').send(body)

    expect(res.status).toBe(400)
    expect(db.prepare('SELECT COUNT(*) AS n FROM food_logs').get()).toEqual({ n: 0 })
  })

  // The server can't know the user's local day, so it no longer guesses one in UTC
  it.each(['/api/logs', '/api/logs/summary'])('%s answers 400 when no date is sent', async (path) => {
    const res = await alice.get(path)

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/date/)
  })

  it.each(['/api/logs', '/api/logs/summary'])('%s answers 400 for a day that does not exist', async (path) => {
    expect((await alice.get(`${path}?date=2026-02-30`)).status).toBe(400)
  })

  it('history rejects days that do not exist, such as 2026-02-30', async () => {
    const res = await alice.get('/api/logs/history?from=2026-02-30&to=2026-03-02')

    expect(res.status).toBe(400)
  })

  it('history accepts 29 February in a leap year', async () => {
    expect((await alice.get('/api/logs/history?from=2028-02-29&to=2028-03-01')).status).toBe(200)
  })
})
