import db from './database'

// Creates the tables if they don't exist yet. Existing tables are not changed,
// so delete app.db after changing the schema.
// user_id is the Clerk user id; there is no users table because Clerk stores the accounts.

db.exec(`
CREATE TABLE IF NOT EXISTS food_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  food_name TEXT NOT NULL,
  calories REAL,
  protein REAL,
  carbs REAL,
  fat REAL,
  quantity REAL NOT NULL DEFAULT 1,
  unit TEXT DEFAULT 'serving',
  logged_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT UNIQUE NOT NULL,
  calories REAL,
  protein REAL,
  carbs REAL,
  fat REAL
);

CREATE TABLE IF NOT EXISTS meal_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meal_plan_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  meal_plan_id INTEGER NOT NULL,
  meal_type TEXT NOT NULL DEFAULT 'meal',
  food_name TEXT NOT NULL,
  calories REAL,
  protein REAL,
  carbs REAL,
  fat REAL,
  quantity REAL NOT NULL DEFAULT 1,
  unit TEXT DEFAULT 'serving',
  FOREIGN KEY (meal_plan_id) REFERENCES meal_plans(id)
);
`)