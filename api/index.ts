// Vercel serverless entry point: runs the whole Express API as one function.
// vercel.json sends every /api/* request here; Express then routes it as it does locally.
import app from '../backend/src/app'

export default app
