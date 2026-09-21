import { describe, it, expect } from 'vitest'
import { mealPlanPresets } from '../data/mealPlanPresets'
import type { MealType } from '../services/api'

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

describe('mealPlanPresets', () => {
  it('provides at least one preset', () => {
    expect(mealPlanPresets.length).toBeGreaterThan(0)
  })

  it.each(mealPlanPresets)('$name covers all four meals of the day', (preset) => {
    const covered = new Set(preset.items.map((item) => item.meal_type))

    for (const mealType of MEAL_TYPES) {
      expect(covered.has(mealType)).toBe(true)
    }
  })

  it.each(mealPlanPresets)('$name has complete, non-negative macros for every item', (preset) => {
    for (const item of preset.items) {
      for (const value of [item.calories, item.protein, item.carbs, item.fat]) {
        expect(value).not.toBeNull()
        expect(value).toBeGreaterThanOrEqual(0)
      }
    }
  })
})
