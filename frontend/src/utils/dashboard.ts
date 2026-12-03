// Pure helpers that turn API data into what the dashboard charts need.
// Kept free of Vue and Chart.js so they can be unit tested on their own.
import type { DailyTotals, MacroSummary } from '../services/api'
import { localDate } from './localDate'

// Energy per gram of each macro (Atwater factors), used for the calorie split.
export const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 } as const

// The last `count` local dates ending with `end`, oldest first, e.g. for a 7-day chart.
export function lastNDays(count: number, end: Date = new Date()): string[] {
  const days: string[] = []
  for (let i = count - 1; i >= 0; i--) {
    // Build each date from its parts so daylight-saving changes cannot skip or repeat a day.
    days.push(localDate(new Date(end.getFullYear(), end.getMonth(), end.getDate() - i)))
  }
  return days
}

// The API only returns days that have entries. Give every requested day a row, with zeros
// for the empty ones, so the bar chart shows a gap instead of silently dropping the day.
export function fillDays(days: string[], rows: DailyTotals[]): DailyTotals[] {
  const byDate = new Map(rows.map((r) => [r.date, r]))
  return days.map((date) => byDate.get(date) ?? { date, calories: 0, protein: 0, carbs: 0, fat: 0 })
}

// How many calories come from protein, carbs and fat. Returns zeros when nothing is logged,
// which the view uses to show an empty state instead of a blank doughnut.
export function macroCalories(s: MacroSummary): { protein: number; carbs: number; fat: number } {
  return {
    protein: Math.round(s.protein * KCAL_PER_GRAM.protein),
    carbs: Math.round(s.carbs * KCAL_PER_GRAM.carbs),
    fat: Math.round(s.fat * KCAL_PER_GRAM.fat),
  }
}

// Percent of a goal reached, capped at 100 for progress bars. No goal set → null.
export function goalPercent(value: number, goal: number | null): number | null {
  if (!goal || goal <= 0) return null
  return Math.min(100, Math.round((value / goal) * 100))
}

// Average of the days that have any calories logged; empty days would drag it down unfairly.
export function averageCalories(days: DailyTotals[]): number {
  const logged = days.filter((d) => d.calories > 0)
  if (logged.length === 0) return 0
  return Math.round(logged.reduce((sum, d) => sum + d.calories, 0) / logged.length)
}

// Short weekday label for the chart axis, e.g. "Mon". Parsed as a local date, not UTC.
export function weekdayLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y!, m! - 1, d!).toLocaleDateString(undefined, { weekday: 'short' })
}
