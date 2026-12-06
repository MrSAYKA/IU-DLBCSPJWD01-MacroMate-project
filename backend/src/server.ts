import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()

// Clerk's middleware runs on every request, so without both keys every route fails with a 500.
// Fail fast at startup with a clear message instead.
const missingKeys = ['CLERK_PUBLISHABLE_KEY', 'CLERK_SECRET_KEY'].filter((name) => !process.env[name])
if (missingKeys.length > 0) {
  console.error(
    `Missing ${missingKeys.join(' and ')} in backend/.env. ` +
      'Copy backend/.env.example to backend/.env and add your Clerk keys (see the README).',
  )
  process.exit(1)
}

import { clerkMiddleware } from '@clerk/express'
import './databaseinit'

import foodRoutes from './routes/food'
import goalsRoutes from './routes/goals'
import logsRoutes from './routes/logs'
import mealPlansRoutes from './routes/mealPlans'

const app = express()
const port = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(clerkMiddleware()) // reads the session token so routes can get the user id

// /api/food is public, the other routes need a signed-in user
app.use('/api/food', foodRoutes)
app.use('/api/goals', goalsRoutes)
app.use('/api/logs', logsRoutes)
app.use('/api/meal-plans', mealPlansRoutes)

app.listen(port, () => {
  console.log(`Running on Port ${port}`)
})
