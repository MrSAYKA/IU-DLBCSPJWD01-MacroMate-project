import { Router, Response } from 'express'
import { requireUser, currentUserId } from '../middleware/requireUser'
import db from '../database'
import { isValidDate, isValidDateTime, isOptionalAmount, isOptionalQuantity, isNonEmptyString } from '../validation'

const router = Router()

router.use(requireUser)

// The server can't know the user's local day (a UTC default would be wrong near midnight),
// so the routes that read one day need the browser to send it.
const DATE_REQUIRED = 'date is required and must be a real day written as YYYY-MM-DD'

// GET /api/logs/summary?date=YYYY-MM-DD - totals for one day (zeros if nothing logged)
router.get('/summary', (req, res: Response) => {
  const userId = currentUserId(req)
  const date = req.query.date
  if (!isValidDate(date)) {
    res.status(400).json({ error: DATE_REQUIRED })
    return
  }
  const summary = db
    .prepare(
      `SELECT
        COALESCE(SUM(calories * quantity), 0) AS calories,
        COALESCE(SUM(protein * quantity), 0)  AS protein,
        COALESCE(SUM(carbs * quantity), 0)    AS carbs,
        COALESCE(SUM(fat * quantity), 0)      AS fat
      FROM food_logs
      WHERE user_id = ? AND date(logged_at) = ?`,
    )
    .get(userId, date)
  res.json(summary)
})

const MAX_HISTORY_DAYS = 92

// Daily totals for a date range, used by the dashboard charts.
// GET /api/logs/history?from=YYYY-MM-DD&to=YYYY-MM-DD (both inclusive, in the user's local days).
// Only days that have entries are returned; the frontend fills the gaps with zeros.
router.get('/history', (req, res: Response) => {
  const userId = currentUserId(req)
  const { from, to } = req.query
  if (!isValidDate(from) || !isValidDate(to)) {
    res.status(400).json({ error: 'from and to must be real days written as YYYY-MM-DD' })
    return
  }
  // Day count between the two dates; guards against reversed or huge ranges.
  const span = (Date.parse(to) - Date.parse(from)) / 86_400_000
  if (span < 0 || span >= MAX_HISTORY_DAYS) {
    res.status(400).json({ error: `to must be on or after from, at most ${MAX_HISTORY_DAYS} days apart` })
    return
  }
  const days = db
    .prepare(
      `SELECT
        date(logged_at)                       AS date,
        COALESCE(SUM(calories * quantity), 0) AS calories,
        COALESCE(SUM(protein * quantity), 0)  AS protein,
        COALESCE(SUM(carbs * quantity), 0)    AS carbs,
        COALESCE(SUM(fat * quantity), 0)      AS fat
      FROM food_logs
      WHERE user_id = ? AND date(logged_at) BETWEEN ? AND ?
      GROUP BY date(logged_at)
      ORDER BY date(logged_at) ASC`,
    )
    .all(userId, from, to)
  res.json({ days })
})

// GET /api/logs?date=YYYY-MM-DD - entries for one day
router.get('/', (req, res: Response) => {
  const userId = currentUserId(req)
  const date = req.query.date
  if (!isValidDate(date)) {
    res.status(400).json({ error: DATE_REQUIRED })
    return
  }
  const logs = db
    .prepare(
      `SELECT id, food_name, calories, protein, carbs, fat, quantity, unit, logged_at
      FROM food_logs
      WHERE user_id = ? AND date(logged_at) = ?
      ORDER BY logged_at ASC`,
    )
    .all(userId, date)
  res.json({ logs })
})

// POST /api/logs - values are already calculated for the portion by the frontend
router.post('/', (req, res: Response) => {
  const userId = currentUserId(req)
  // Express 5 leaves req.body undefined when the request has no JSON body
  const { food_name, calories, protein, carbs, fat, quantity = 1, unit = 'serving', logged_at } = req.body ?? {}
  if (!isNonEmptyString(food_name)) {
    res.status(400).json({ error: 'food_name is required' })
    return
  }
  if (![calories, protein, carbs, fat].every(isOptionalAmount)) {
    res.status(400).json({ error: 'calories, protein, carbs and fat must be numbers of 0 or more, or null' })
    return
  }
  if (!isOptionalQuantity(quantity)) {
    res.status(400).json({ error: 'quantity must be a number above 0' })
    return
  }
  // The browser sends its local date and time so the entry lands on the day the user is viewing.
  if (logged_at !== undefined && !isValidDateTime(logged_at)) {
    res.status(400).json({ error: 'logged_at must be a real date and time written as YYYY-MM-DD HH:MM:SS' })
    return
  }
  const result = db
    .prepare(
      `INSERT INTO food_logs (user_id, food_name, calories, protein, carbs, fat, quantity, unit, logged_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')))`,
    )
    .run(userId, food_name, calories ?? null, protein ?? null, carbs ?? null, fat ?? null, quantity ?? 1, unit ?? 'serving', logged_at ?? null)
  res.status(201).json({ id: result.lastInsertRowid })
})

// DELETE /api/logs/:id - only the owner's entries can be deleted
router.delete('/:id', (req, res: Response) => {
  const userId = currentUserId(req)
  const result = db
    .prepare('DELETE FROM food_logs WHERE id = ? AND user_id = ?')
    .run(req.params.id, userId)
  if (result.changes === 0) {
    res.status(404).json({ error: 'Log not found' })
    return
  }
  res.json({ success: true })
})

export default router
