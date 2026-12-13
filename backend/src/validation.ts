// Input checks shared by the routes

// A real calendar day written as YYYY-MM-DD. Rejects days that don't exist, such as 2026-02-30.
export function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  // Date rolls 2026-02-30 over to 2026-03-02, so a non-existent day won't read back the same
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

// A real local date and time written as YYYY-MM-DD HH:MM:SS
export function isValidDateTime(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = /^(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(value)
  if (!match) return false
  const [, date, h, m, s] = match
  return isValidDate(date) && Number(h) < 24 && Number(m) < 60 && Number(s) < 60
}

// A macro or goal value: left out (null/undefined) or a number of zero or more
export function isOptionalAmount(value: unknown): boolean {
  return value == null || (typeof value === 'number' && Number.isFinite(value) && value >= 0)
}

// A quantity: left out (null/undefined) or a number above zero
export function isOptionalQuantity(value: unknown): boolean {
  return value == null || (typeof value === 'number' && Number.isFinite(value) && value > 0)
}

// A non-empty string after trimming
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

// The meals a plan item can belong to (MealType in frontend/src/services/api.ts)
export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const
