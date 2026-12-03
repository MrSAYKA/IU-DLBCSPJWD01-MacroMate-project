import { describe, it, expect } from 'vitest'
import { averageCalories, fillDays, goalPercent, lastNDays, macroCalories } from '../utils/dashboard'

// Test data: a week with entries on two days only.
const row = (date: string, calories: number) => ({ date, calories, protein: 0, carbs: 0, fat: 0 })

describe('lastNDays', () => {
  it('returns N local dates, oldest first, ending on the given day', () => {
    expect(lastNDays(3, new Date(2026, 11, 3, 12))).toEqual(['2026-12-01', '2026-12-02', '2026-12-03'])
  })

  it('crosses month and year boundaries', () => {
    expect(lastNDays(3, new Date(2027, 0, 1, 12))).toEqual(['2026-12-30', '2026-12-31', '2027-01-01'])
  })

  it('does not skip or repeat a day across a daylight-saving change', () => {
    const days = lastNDays(7, new Date(2026, 2, 31, 0, 30))
    expect(new Set(days).size).toBe(7)
    expect(days[0]).toBe('2026-03-25')
  })
})

describe('fillDays', () => {
  it('keeps every requested day and fills missing ones with zeros', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-03']
    const filled = fillDays(days, [row('2026-12-03', 1800), row('2026-12-01', 2100)])
    expect(filled.map((d) => d.date)).toEqual(days)
    expect(filled.map((d) => d.calories)).toEqual([2100, 0, 1800])
  })

  it('ignores rows outside the requested days', () => {
    expect(fillDays(['2026-12-01'], [row('2026-11-30', 500)])).toEqual([row('2026-12-01', 0)])
  })
})

describe('macroCalories', () => {
  it('converts grams to kcal with 4/4/9', () => {
    expect(macroCalories({ calories: 0, protein: 100, carbs: 200, fat: 50 })).toEqual({
      protein: 400,
      carbs: 800,
      fat: 450,
    })
  })
})

describe('goalPercent', () => {
  it('returns the rounded share of the goal', () => {
    expect(goalPercent(1000, 2000)).toBe(50)
  })

  it('caps at 100 when over the goal', () => {
    expect(goalPercent(2500, 2000)).toBe(100)
  })

  it('returns null when no goal is set', () => {
    expect(goalPercent(1000, null)).toBeNull()
    expect(goalPercent(1000, 0)).toBeNull()
  })
})

describe('averageCalories', () => {
  it('averages only days with something logged', () => {
    expect(averageCalories([row('a', 2000), row('b', 0), row('c', 1000)])).toBe(1500)
  })

  it('is 0 for an empty week', () => {
    expect(averageCalories([row('a', 0)])).toBe(0)
  })
})
