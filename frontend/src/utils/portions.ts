// Portion maths shared by the Track and Meal Plans pages.
// Kept free of Vue so it can be unit tested on its own.
import type { MealPlanItem } from '../services/api'
import type { MacroKey } from './plates'

// Calories and macros; null means the value is unknown (Open Food Facts doesn't always have it)
export type Macros = Record<MacroKey, number | null>

// One value per 100 g → the value for `grams`, rounded to one decimal. Unknown stays unknown.
function scaleValue(per100g: number | null | undefined, grams: number): number | null {
  if (per100g == null) return null
  return +((per100g / 100) * grams).toFixed(1)
}

// Turns food values given per 100 g into the values for the chosen amount in grams
export function scaleToGrams(per100g: Macros, grams: number): Macros {
  return {
    calories: scaleValue(per100g.calories, grams),
    protein: scaleValue(per100g.protein, grams),
    carbs: scaleValue(per100g.carbs, grams),
    fat: scaleValue(per100g.fat, grams),
  }
}

// Total of one value across a meal plan, rounded to a whole number. Unknown values count as 0.
// Each item counts quantity times, the same way the backend adds up logged entries.
export function planTotal(items: Pick<MealPlanItem, MacroKey | 'quantity'>[], key: MacroKey): number {
  return Math.round(items.reduce((sum, item) => sum + (item[key] ?? 0) * (item.quantity ?? 1), 0))
}
