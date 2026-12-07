// One colour per macro, taken from weight-plate colours. Used by the dashboard, Track and charts.
export type MacroKey = 'calories' | 'protein' | 'carbs' | 'fat'

export const PLATE_COLORS: Record<MacroKey, string> = {
  calories: '#d23b2f',
  protein: '#2d5da8',
  carbs: '#e8b90f',
  fat: '#24804f',
}

export const MACRO_LABELS: Record<MacroKey, string> = {
  calories: 'Calories',
  protein: 'Protein',
  carbs: 'Carbs',
  fat: 'Fat',
}

export const MACRO_UNITS: Record<MacroKey, string> = {
  calories: 'kcal',
  protein: 'g',
  carbs: 'g',
  fat: 'g',
}

export const MACRO_KEYS: MacroKey[] = ['calories', 'protein', 'carbs', 'fat']
