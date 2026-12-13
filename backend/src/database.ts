import Database from 'better-sqlite3'
import path from 'path'

// Shared SQLite connection. The file (backend/app.db) is created on first start.
// DB_PATH overrides the location; the tests set it to ':memory:' so they never touch app.db.
const db = new Database(process.env.DB_PATH || path.join(__dirname, '..', 'app.db'))
export default db
