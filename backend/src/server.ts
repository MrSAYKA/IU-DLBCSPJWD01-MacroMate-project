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

// Loaded with require() after the key check, so Clerk and the database are only set up once
// the keys are known to be there (an import at the top would run before the check)
const app = require('./app').default as import('express').Express

const port = process.env.PORT || 3000

app.listen(port, () => {
  console.log(`Running on Port ${port}`)
})
