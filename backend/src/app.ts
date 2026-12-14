import express from 'express'
import cors from 'cors'
import { clerkMiddleware } from '@clerk/express'
import './databaseinit'
import { frontendApiUrl, hasSecretKey, publishableKey } from './clerkConfig'
import { jwksFromFrontendApi, publicKeyAuth } from './middleware/publicKeyAuth'

import foodRoutes from './routes/food'
import goalsRoutes from './routes/goals'
import logsRoutes from './routes/logs'
import mealPlansRoutes from './routes/mealPlans'

// The Express app without app.listen(), so the tests can send requests to it directly.
// server.ts starts it locally and api/index.ts (repo root) runs it on Vercel.
const app = express()

app.use(cors())
app.use(express.json())

// Reads the session token so routes can get the user id. With a secret key this is Clerk's own
// middleware. Without one (e.g. a fresh clone with no .env) the token is checked against the
// Clerk instance's public signing keys, so the app works with no secrets at all.
if (hasSecretKey()) {
  app.use(clerkMiddleware({ publishableKey: publishableKey() }))
} else {
  const issuer = frontendApiUrl(publishableKey())
  app.use(publicKeyAuth(jwksFromFrontendApi(issuer), issuer))
}

// /api/food is public, the other routes need a signed-in user
app.use('/api/food', foodRoutes)
app.use('/api/goals', goalsRoutes)
app.use('/api/logs', logsRoutes)
app.use('/api/meal-plans', mealPlansRoutes)

export default app
