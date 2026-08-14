import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()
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
app.use(clerkMiddleware())

app.use('/api/food', foodRoutes)
app.use('/api/goals', goalsRoutes)
app.use('/api/logs', logsRoutes)
app.use('/api/meal-plans', mealPlansRoutes)

app.listen(port, () => {
  console.log(`Running on Port ${port}`)
})
