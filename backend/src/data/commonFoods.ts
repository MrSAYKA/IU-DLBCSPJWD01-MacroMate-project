export interface CommonFood {
  name: string
  aliases?: string[]
  calories: number
  protein: number
  carbs: number
  fat: number
}

// Fixed per-100g macros for staples that Open Food Facts (a database of scanned
// packaged products) covers poorly or inconsistently. Checked first and merged
// ahead of Open Food Facts results so common searches stay reliable.
export const commonFoods: CommonFood[] = [
  { name: 'Jasmine Rice', aliases: ['jasmine'], calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: 'Basmati Rice', aliases: ['basmati'], calories: 121, protein: 3.5, carbs: 25, fat: 0.4 },
  { name: 'White Rice', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: 'Brown Rice', calories: 112, protein: 2.6, carbs: 24, fat: 0.9 },
  { name: 'Quinoa', calories: 120, protein: 4.4, carbs: 21, fat: 1.9 },
  { name: 'Oatmeal', aliases: ['oats', 'rolled oats'], calories: 68, protein: 2.4, carbs: 12, fat: 1.4 },
  { name: 'Whole Wheat Bread', calories: 247, protein: 13, carbs: 41, fat: 3.4 },
  { name: 'White Bread', calories: 265, protein: 9, carbs: 49, fat: 3.2 },
  { name: 'Pasta', aliases: ['spaghetti'], calories: 131, protein: 5, carbs: 25, fat: 1.1 },
  { name: 'Sweet Potato', calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
  { name: 'Potato', calories: 77, protein: 2, carbs: 17, fat: 0.1 },

  { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Chicken Thigh', calories: 209, protein: 26, carbs: 0, fat: 10.9 },
  { name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: 'Tuna', calories: 132, protein: 28, carbs: 0, fat: 1.3 },
  { name: 'Lean Beef', aliases: ['beef', 'ground beef'], calories: 217, protein: 26, carbs: 0, fat: 12 },
  { name: 'Pork Chop', calories: 231, protein: 25, carbs: 0, fat: 14 },
  { name: 'Egg', aliases: ['eggs'], calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5 },
  { name: 'Egg White', aliases: ['egg whites'], calories: 52, protein: 11, carbs: 0.7, fat: 0.2 },
  { name: 'Tofu', calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  { name: 'Greek Yogurt', calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { name: 'Cottage Cheese', calories: 98, protein: 11, carbs: 3.4, fat: 4.3 },
  { name: 'Milk', calories: 42, protein: 3.4, carbs: 5, fat: 1 },

  { name: 'Almonds', calories: 579, protein: 21, carbs: 22, fat: 50 },
  { name: 'Peanut Butter', calories: 588, protein: 25, carbs: 20, fat: 50 },
  { name: 'Olive Oil', calories: 884, protein: 0, carbs: 0, fat: 100 },
  { name: 'Avocado', calories: 160, protein: 2, carbs: 8.5, fat: 14.7 },
  { name: 'Walnuts', calories: 654, protein: 15, carbs: 14, fat: 65 },

  { name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
  { name: 'Spinach', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Apple', calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
  { name: 'Orange', calories: 47, protein: 0.9, carbs: 12, fat: 0.1 },
  { name: 'Blueberries', calories: 57, protein: 0.7, carbs: 14, fat: 0.3 },
  { name: 'Carrot', calories: 41, protein: 0.9, carbs: 10, fat: 0.2 },
  { name: 'Tomato', calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
]

// Matches name or aliases, returned in the same format as Open Food Facts results
export function matchCommonFoods(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return []

  return commonFoods
    .filter((f) => f.name.toLowerCase().includes(q) || f.aliases?.some((a) => a.includes(q) || q.includes(a)))
    .map((f) => ({
      name: f.name,
      brand: 'Common foods',
      servingSize: '100g',
      calories: f.calories,
      protein: f.protein,
      carbs: f.carbs,
      fat: f.fat,
    }))
}
