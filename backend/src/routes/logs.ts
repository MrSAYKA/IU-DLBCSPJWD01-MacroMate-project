import { Router, Response } from 'express'
import { requireUser, currentUserId } from '../middleware/requireUser'
import db from '../database'

const router = Router()

router.use(requireUser)

// GET /api/logs/summary?date= - totals for one day (zeros if nothing logged)
router.get('/summary', (req, res: Response) => {
  const userId = currentUserId(req)
  const date = (req.query.date as string) ?? new Date().toISOString().slice(0, 10)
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

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const MAX_HISTORY_DAYS = 92

// Daily totals for a date range, used by the dashboard charts.
// GET /api/logs/history?from=YYYY-MM-DD&to=YYYY-MM-DD (both inclusive, in the user's local days).
// Only days that have entries are returned; the frontend fills the gaps with zeros.
router.get('/history', (req, res: Response) => {
  const userId = currentUserId(req)
  const from = req.query.from as string | undefined
  const to = req.query.to as string | undefined
  if (!from || !to || !DATE_RE.test(from) || !DATE_RE.test(to)) {
    res.status(400).json({ error: 'from and to must look like YYYY-MM-DD' })
    return
  }
  // Day count between the two dates; guards against reversed or huge ranges.
  const span = (Date.parse(to) - Date.parse(from)) / 86_400_000
  if (Number.isNaN(span) || span < 0 || span >= MAX_HISTORY_DAYS) {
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

// GET /api/logs?date= - entries for one day
router.get('/', (req, res: Response) => {
  const userId = currentUserId(req)
  const date = (req.query.date as string) ?? new Date().toISOString().slice(0, 10)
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
  const { food_name, calories, protein, carbs, fat, quantity = 1, unit = 'serving', logged_at } = req.body
  if (!food_name) {
    res.status(400).json({ error: 'food_name is required' })
    return
  }
  // The browser sends its local date and time so the entry lands on the day the user is viewing.
  if (logged_at !== undefined && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(logged_at)) {
    res.status(400).json({ error: 'logged_at must look like YYYY-MM-DD HH:MM:SS' })
    return
  }
  const result = db
    .prepare(
      `INSERT INTO food_logs (user_id, food_name, calories, protein, carbs, fat, quantity, unit, logged_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')))`,
    )
    .run(userId, food_name, calories ?? null, protein ?? null, carbs ?? null, fat ?? null, quantity, unit, logged_at ?? null)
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
