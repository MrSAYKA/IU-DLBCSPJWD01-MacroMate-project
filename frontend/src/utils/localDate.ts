// Dates in the app are the user's local calendar day. `toISOString()` gives the UTC day,
// which is wrong around midnight in every time zone except UTC.
const pad = (n: number) => String(n).padStart(2, '0')

// YYYY-MM-DD in local time.
export function localDate(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// "YYYY-MM-DD HH:MM:SS" for the given day at the current local time, the format the API stores.
export function localDateTime(date: string, now: Date = new Date()): string {
  return `${date} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}
