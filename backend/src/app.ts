import express from 'express'
import cors from 'cors'
import { clerkMiddleware } from '@clerk/express'
import './databaseinit'

import foodRoutes from './routes/food'
import goalsRoutes from './routes/goals'
import logsRoutes from './routes/logs'
import mealPlansRoutes from './routes/mealPlans'

// The Express app without app.listen(), so the tests can send requests to it directly.
// server.ts checks the Clerk keys and starts it.
const app = express()

app.use(cors())
app.use(express.json())
app.use(clerkMiddleware()) // reads the session token so routes can get the user id

// /api/food is public, the other routes need a signed-in user
app.use('/api/food', foodRoutes)
app.use('/api/goals', goalsRoutes)
app.use('/api/logs', logsRoutes)
app.use('/api/meal-plans', mealPlansRoutes)

export default app
