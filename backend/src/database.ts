import Database from 'better-sqlite3'
import path from 'path'

// Shared SQLite connection. The file (backend/app.db) is created on first start.
// DB_PATH overrides the location; the tests set it to ':memory:' so they never touch app.db.
// On Vercel only /tmp is writable, so the database lives there (it is reset when the
// serverless function restarts).
function defaultPath() {
  if (process.env.VERCEL) return '/tmp/app.db'
  return path.join(__dirname, '..', 'app.db')
}

const db = new Database(process.env.DB_PATH || defaultPath())
export default db
