import { Router, Response } from 'express'
import { requireAuth, getAuth } from '@clerk/express'
import db from '../database'

const router = Router()

router.use(requireAuth())

router.get('/', (req, res: Response) => {
  const { userId } = getAuth(req)
  const goals = db
    .prepare('SELECT calories, protein, carbs, fat FROM goals WHERE user_id = ?')
    .get(userId) as { calories: number; protein: number; carbs: number; fat: number } | undefined
  res.json(goals ?? { calories: null, protein: null, carbs: null, fat: null })
})

router.put('/', (req, res: Response) => {
  const { userId } = getAuth(req)
  const { calories, protein, carbs, fat } = req.body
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
