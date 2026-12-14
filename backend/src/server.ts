import dotenv from 'dotenv'
dotenv.config()

// Loaded with require() after dotenv, so the Clerk settings in app.ts see the .env values
// (an import at the top would run before dotenv.config())
const app = require('./app').default as import('express').Express
const { hasSecretKey } = require('./clerkConfig') as typeof import('./clerkConfig')

const port = process.env.PORT || 3000

app.listen(port, () => {
  console.log(`Running on Port ${port}`)
  if (!hasSecretKey()) {
    console.log('No CLERK_SECRET_KEY set: checking sign-ins with Clerk\'s public keys (no secret needed).')
  }
})
