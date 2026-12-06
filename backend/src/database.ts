import Database from 'better-sqlite3'
import path from 'path'

// Shared SQLite connection. The file (backend/app.db) is created on first start.
const db = new Database(path.join(__dirname, '..', 'app.db'))
export default db
