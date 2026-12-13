import { describe, it, expect } from 'vitest'
import { scaleToGrams, planTotal } from '../utils/portions'
import { mealPlanPresets } from '../data/mealPlanPresets'
import type { MealPlanItem } from '../services/api'

// Chicken breast per 100 g
const chicken = { calories: 165, protein: 31, carbs: 0, fat: 3.6 }

describe('scaleToGrams', () => {
  it('returns the per-100 g values unchanged for 100 g', () => {
    expect(scaleToGrams(chicken, 100)).toEqual(chicken)
  })

  it('scales up and down with the amount', () => {
    expect(scaleToGrams(chicken, 150)).toEqual({ calories: 247.5, protein: 46.5, carbs: 0, fat: 5.4 })
    expect(scaleToGrams(chicken, 50)).toEqual({ calories: 82.5, protein: 15.5, carbs: 0, fat: 1.8 })
  })

  it('rounds to one decimal', () => {
    // 52 kcal * 0.33 = 17.16, 0.3 g * 0.33 = 0.099
    expect(scaleToGrams({ calories: 52, protein: 0.3, carbs: 14, fat: 0.2 }, 33)).toEqual({
      calories: 17.2,
      protein: 0.1,
      carbs: 4.6,
      fat: 0.1,
    })
  })

  it('returns numbers, not strings', () => {
    const scaled = scaleToGrams(chicken, 33)

    for (const value of Object.values(scaled)) expect(typeof value).toBe('number')
  })

  it('keeps unknown values unknown instead of turning them into 0', () => {
    expect(scaleToGrams({ calories: 326, protein: null, carbs: null, fat: null }, 200)).toEqual({
      calories: 652,
      protein: null,
      carbs: null,
      fat: null,
    })
  })

  it('keeps a real 0 as 0', () => {
    expect(scaleToGrams({ calories: 0, protein: 0, carbs: 0, fat: 0 }, 250)).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 })
  })
})

describe('planTotal', () => {
  const item = (overrides: Partial<MealPlanItem>): MealPlanItem => ({
    meal_type: 'lunch',
    food_name: 'Food',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    quantity: 1,
    unit: '100g',
    ...overrides,
  })

  it('adds one value across all items and rounds to a whole number', () => {
    const items = [item({ calories: 247.5, protein: 46.5 }), item({ calories: 130.4, protein: 2.7 })]

    expect(planTotal(items, 'calories')).toBe(378)
    expect(planTotal(items, 'protein')).toBe(49)
  })

  it('counts unknown values as 0', () => {
    const items = [item({ fat: null }), item({ fat: 5.4 })]

    expect(planTotal(items, 'fat')).toBe(5)
  })

  it('multiplies by quantity, like the backend does for logged entries', () => {
    expect(planTotal([item({ calories: 70, quantity: 3 }), item({ calories: 100 })], 'calories')).toBe(310)
  })

  it('is 0 for an empty plan', () => {
    expect(planTotal([], 'calories')).toBe(0)
  })

  it('matches a hand-added total for the Balanced Full Day preset', () => {
    const preset = mealPlanPresets.find((p) => p.name === 'Balanced Full Day')!

    // 156 + 150 + 250 + 215 + 50 + 280 + 112 + 55 + 150 + 160
    expect(planTotal(preset.items, 'calories')).toBe(1578)
  })
})
