import { Router, Response } from 'express'
import { requireUser, currentUserId } from '../middleware/requireUser'
import db from '../database'
import { isValidDate, isOptionalAmount, isOptionalQuantity, isNonEmptyString, MEAL_TYPES } from '../validation'

const router = Router()

router.use(requireUser)

interface PlanItemInput {
  meal_type: string
  food_name: string
  calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
  quantity: number
  unit: string
}

// GET /api/meal-plans - user's plans with their items, newest first
router.get('/', (req, res: Response) => {
  const userId = currentUserId(req)
  const plans = db
    .prepare('SELECT id, name, created_at FROM meal_plans WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as { id: number; name: string; created_at: string }[]

  const itemStmt = db.prepare(
    'SELECT id, meal_type, food_name, calories, protein, carbs, fat, quantity, unit FROM meal_plan_items WHERE meal_plan_id = ?',
  )
  const result = plans.map((plan) => ({
    ...plan,
    items: itemStmt.all(plan.id),
  }))
  res.json({ plans: result })
})

// Why an item can't be saved, or null if it can
function itemProblem(item: unknown): string | null {
  if (typeof item !== 'object' || item === null) return 'each item must be an object'
  const i = item as Record<string, unknown>
  if (!MEAL_TYPES.includes(i.meal_type as (typeof MEAL_TYPES)[number])) return `meal_type must be one of ${MEAL_TYPES.join(', ')}`
  if (!isNonEmptyString(i.food_name)) return 'each item needs a food_name'
  if (![i.calories, i.protein, i.carbs, i.fat].every(isOptionalAmount)) return 'calories, protein, carbs and fat must be numbers of 0 or more, or null'
  if (!isOptionalQuantity(i.quantity)) return 'quantity must be a number above 0'
  return null
}

// POST /api/meal-plans - { name, items }
router.post('/', (req, res: Response) => {
  const userId = currentUserId(req)
  // Express 5 leaves req.body undefined when the request has no JSON body
  const { name, items } = (req.body ?? {}) as { name: unknown; items: unknown }
  if (!isNonEmptyString(name) || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'name and at least one item are required' })
    return
  }
  // Checked up front so a bad item answers 400 instead of failing half-way through the insert
  const problem = items.map(itemProblem).find((p) => p !== null)
  if (problem) {
    res.status(400).json({ error: problem })
    return
  }

  const insertPlan = db.prepare('INSERT INTO meal_plans (user_id, name) VALUES (?, ?)')
  const insertItem = db.prepare(`
    INSERT INTO meal_plan_items (meal_plan_id, meal_type, food_name, calories, protein, carbs, fat, quantity, unit)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  // transaction so the plan is never saved without its items
  const planId = db.transaction(() => {
    const result = insertPlan.run(userId, name)
    const id = result.lastInsertRowid
    for (const item of items as PlanItemInput[]) {
      insertItem.run(
        id,
        item.meal_type,
        item.food_name,
        item.calories ?? null,
        item.protein ?? null,
        item.carbs ?? null,
        item.fat ?? null,
        item.quantity ?? 1,
        item.unit ?? 'serving',
      )
    }
    return id
  })()

  res.status(201).json({ id: planId })
})

// DELETE /api/meal-plans/:id - deletes the items first because of the foreign key
router.delete('/:id', (req, res: Response) => {
  const userId = currentUserId(req)
  const plan = db
    .prepare('SELECT id FROM meal_plans WHERE id = ? AND user_id = ?')
    .get(req.params.id, userId)
  if (!plan) {
    res.status(404).json({ error: 'Meal plan not found' })
    return
  }
  db.transaction(() => {
    db.prepare('DELETE FROM meal_plan_items WHERE meal_plan_id = ?').run(req.params.id)
    db.prepare('DELETE FROM meal_plans WHERE id = ?').run(req.params.id)
  })()
  res.json({ success: true })
})

// POST /api/meal-plans/:id/log - copies all items into the food log for { date }
// The date is required: the server can't know the user's local day.
router.post('/:id/log', (req, res: Response) => {
  const userId = currentUserId(req)
  const date = req.body?.date
  if (!isValidDate(date)) {
    res.status(400).json({ error: 'date is required and must be a real day written as YYYY-MM-DD' })
    return
  }

  const plan = db
    .prepare('SELECT id FROM meal_plans WHERE id = ? AND user_id = ?')
    .get(req.params.id, userId)
  if (!plan) {
    res.status(404).json({ error: 'Meal plan not found' })
    return
  }

  const items = db
    .prepare('SELECT food_name, calories, protein, carbs, fat, quantity, unit FROM meal_plan_items WHERE meal_plan_id = ?')
    .all(req.params.id) as PlanItemInput[]

  const insertLog = db.prepare(`
    INSERT INTO food_logs (user_id, food_name, calories, protein, carbs, fat, quantity, unit, logged_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  // plans have no meal times, so everything is logged at noon
  const loggedAt = `${date} 12:00:00`

  db.transaction(() => {
    for (const item of items) {
      insertLog.run(userId, item.food_name, item.calories, item.protein, item.carbs, item.fat, item.quantity, item.unit, loggedAt)
    }
  })()

  res.json({ success: true, count: items.length })
})

export default router
