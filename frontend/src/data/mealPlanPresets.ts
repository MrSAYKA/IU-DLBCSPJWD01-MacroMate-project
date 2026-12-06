import type { MealPlanItem } from '../services/api'

export interface MealPlanPreset {
  name: string
  items: MealPlanItem[]
}

// Example plans the user can start from and edit before saving
export const mealPlanPresets: MealPlanPreset[] = [
  {
    name: 'Balanced Full Day',
    items: [
      { meal_type: 'breakfast', food_name: 'Eggs (2 large)', calories: 156, protein: 12.6, carbs: 1.1, fat: 10.6, quantity: 1, unit: '2 eggs' },
      { meal_type: 'breakfast', food_name: 'Oatmeal', calories: 150, protein: 5, carbs: 27, fat: 3, quantity: 1, unit: '1 cup cooked' },
      { meal_type: 'lunch', food_name: 'Grilled Chicken Breast', calories: 250, protein: 47, carbs: 0, fat: 5, quantity: 1, unit: '150g' },
      { meal_type: 'lunch', food_name: 'Brown Rice', calories: 215, protein: 5, carbs: 45, fat: 2, quantity: 1, unit: '1 cup cooked' },
      { meal_type: 'lunch', food_name: 'Mixed Vegetables', calories: 50, protein: 2, carbs: 10, fat: 0, quantity: 1, unit: '1 cup' },
      { meal_type: 'dinner', food_name: 'Salmon Fillet', calories: 280, protein: 39, carbs: 0, fat: 13, quantity: 1, unit: '150g' },
      { meal_type: 'dinner', food_name: 'Sweet Potato', calories: 112, protein: 2, carbs: 26, fat: 0, quantity: 1, unit: '1 medium' },
      { meal_type: 'dinner', food_name: 'Steamed Broccoli', calories: 55, protein: 4, carbs: 11, fat: 0, quantity: 1, unit: '1 cup' },
      { meal_type: 'snack', food_name: 'Greek Yogurt', calories: 150, protein: 20, carbs: 8, fat: 4, quantity: 1, unit: '1 cup' },
      { meal_type: 'snack', food_name: 'Almonds', calories: 160, protein: 6, carbs: 6, fat: 14, quantity: 1, unit: '28g' },
    ],
  },
  {
    name: 'High Protein Day',
    items: [
      { meal_type: 'breakfast', food_name: 'Egg Whites', calories: 104, protein: 22, carbs: 1, fat: 0, quantity: 1, unit: '200g' },
      { meal_type: 'breakfast', food_name: 'Greek Yogurt', calories: 150, protein: 20, carbs: 8, fat: 4, quantity: 1, unit: '1 cup' },
      { meal_type: 'lunch', food_name: 'Grilled Chicken Breast', calories: 330, protein: 62, carbs: 0, fat: 7, quantity: 1, unit: '200g' },
      { meal_type: 'lunch', food_name: 'Quinoa', calories: 220, protein: 8, carbs: 39, fat: 4, quantity: 1, unit: '1 cup cooked' },
      { meal_type: 'dinner', food_name: 'Lean Beef', calories: 250, protein: 38, carbs: 0, fat: 10, quantity: 1, unit: '150g' },
      { meal_type: 'dinner', food_name: 'Steamed Broccoli', calories: 55, protein: 4, carbs: 11, fat: 0, quantity: 1, unit: '1 cup' },
      { meal_type: 'snack', food_name: 'Protein Shake', calories: 120, protein: 24, carbs: 3, fat: 1, quantity: 1, unit: '1 scoop + water' },
      { meal_type: 'snack', food_name: 'Almonds', calories: 160, protein: 6, carbs: 6, fat: 14, quantity: 1, unit: '28g' },
    ],
  },
]
