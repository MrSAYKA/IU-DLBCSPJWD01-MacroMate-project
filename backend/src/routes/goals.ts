import { Router, Response } from 'express'
import { requireUser, currentUserId } from '../middleware/requireUser'
import db from '../database'
import { isOptionalAmount } from '../validation'

const router = Router()

router.use(requireUser)

// GET /api/goals - all null if the user hasn't saved goals yet
router.get('/', (req, res: Response) => {
  const userId = currentUserId(req)
  const goals = db
    .prepare('SELECT calories, protein, carbs, fat FROM goals WHERE user_id = ?')
    .get(userId) as { calories: number; protein: number; carbs: number; fat: number } | undefined
  res.json(goals ?? { calories: null, protein: null, carbs: null, fat: null })
})

// PUT /api/goals - insert on first save, update afterwards
// Each goal is a number of zero or more, or null/left out for "no goal".
router.put('/', (req, res: Response) => {
  const userId = currentUserId(req)
  // Express 5 leaves req.body undefined when the request has no JSON body. Without this check an
  // empty request would save four nulls and wipe the user's goals.
  if (typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
    res.status(400).json({ error: 'Send the goals as a JSON object' })
    return
  }
  const { calories, protein, carbs, fat } = req.body
  if (![calories, protein, carbs, fat].every(isOptionalAmount)) {
    res.status(400).json({ error: 'calories, protein, carbs and fat must be numbers of 0 or more, or null' })
    return
  }
  db.prepare(`
    INSERT INTO goals (user_id, calories, protein, carbs, fat)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      calories = excluded.calories,
      protein = excluded.protein,
      carbs = excluded.carbs,
      fat = excluded.fat
  `).run(userId, calories ?? null, protein ?? null, carbs ?? null, fat ?? null)
  res.json({ success: true })
})

export default router
