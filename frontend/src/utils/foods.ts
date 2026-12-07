import type { FoodItem } from '../services/api'

// Open Food Facts brands sometimes carry a language tag ("xx:Crackd"); drop it.
export function cleanBrand(brand: string | null | undefined): string {
  return (brand ?? '').replace(/^[a-z]{2}:/i, '').trim()
}

// Clean brands and drop repeated results (same name and brand) from a search.
export function cleanResults(foods: FoodItem[]): FoodItem[] {
  const seen = new Set<string>()
  const out: FoodItem[] = []
  for (const food of foods) {
    const item = { ...food, brand: cleanBrand(food.brand) }
    const key = `${item.name.trim().toLowerCase()}|${item.brand.toLowerCase()}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(item)
  }
  return out
}
