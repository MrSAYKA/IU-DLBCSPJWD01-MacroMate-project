import { describe, it, expect } from 'vitest'
import { cleanBrand, cleanResults } from '../utils/foods'
import type { FoodItem } from '../services/api'

const food = (name: string, brand: string): FoodItem =>
  ({ name, brand, calories: 100, protein: 1, carbs: 1, fat: 1 }) as FoodItem

describe('cleanBrand', () => {
  it('drops a language tag', () => {
    expect(cleanBrand('xx:Crackd')).toBe('Crackd')
  })
  it('leaves normal brands alone', () => {
    expect(cleanBrand('Common foods')).toBe('Common foods')
    expect(cleanBrand(null)).toBe('')
  })
})

describe('cleanResults', () => {
  it('removes repeated name and brand pairs', () => {
    const out = cleanResults([food('The no egg egg', 'xx:Crackd'), food('The No Egg Egg', 'Crackd'), food('Egg', 'Common foods')])
    expect(out.map((f) => f.name)).toEqual(['The no egg egg', 'Egg'])
    expect(out[0]!.brand).toBe('Crackd')
  })
})
