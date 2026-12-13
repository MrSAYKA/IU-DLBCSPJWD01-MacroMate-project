import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import request from 'supertest'
import { app } from './helpers'
import { matchCommonFoods } from '../src/data/commonFoods'

// Open Food Facts is never called for real: fetch is replaced with fakeOpenFoodFacts below.

interface FakeProduct {
  code: string
  product_name: string
  brands?: string
  nutriments?: Record<string, number>
  serving_size?: string
}

// Answers the search URL with the products' names and each product URL with its nutrition,
// like the two Open Food Facts endpoints the route calls
function fakeOpenFoodFacts(products: FakeProduct[]) {
  return vi.fn(async (input: string | URL) => {
    const url = String(input)
    if (url.startsWith('https://search.openfoodfacts.org/search')) {
      const hits = products.map(({ code, product_name, brands }) => ({ code, product_name, brands }))
      return Response.json({ hits })
    }
    const code = url.match(/\/product\/([^.]+)\.json/)?.[1]
    const product = products.find((p) => p.code === code)
    return product ? Response.json({ product }) : new Response('not found', { status: 404 })
  })
}

const search = (q: string) => request(app).get(`/api/food/search?q=${encodeURIComponent(q)}`)

describe('matchCommonFoods', () => {
  it('matches part of a name, ignoring case and spaces around the query', () => {
    const names = matchCommonFoods('  RICE ').map((f) => f.name)

    expect(names).toEqual(['Jasmine Rice', 'Basmati Rice', 'White Rice', 'Brown Rice'])
  })

  it('matches an alias', () => {
    expect(matchCommonFoods('spaghetti').map((f) => f.name)).toEqual(['Pasta'])
  })

  it('matches when the query contains an alias', () => {
    expect(matchCommonFoods('rolled oats').map((f) => f.name)).toEqual(['Oatmeal'])
  })

  it('returns results in the same shape as Open Food Facts results, per 100 g', () => {
    expect(matchCommonFoods('banana')).toEqual([
      { name: 'Banana', brand: 'Common foods', servingSize: '100g', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
    ])
  })

  it('returns nothing for an empty query or one with no match', () => {
    expect(matchCommonFoods('   ')).toEqual([])
    expect(matchCommonFoods('zzzz')).toEqual([])
  })
})

describe('GET /api/food/search', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('needs no sign-in', async () => {
    vi.stubGlobal('fetch', fakeOpenFoodFacts([]))

    expect((await search('banana')).status).toBe(200)
  })

  it('answers 400 when q is missing or empty', async () => {
    vi.stubGlobal('fetch', fakeOpenFoodFacts([]))

    expect((await request(app).get('/api/food/search')).status).toBe(400)
    expect((await search('')).status).toBe(400)
  })

  describe('with Open Food Facts results', () => {
    beforeEach(() => {
      vi.stubGlobal(
        'fetch',
        fakeOpenFoodFacts([
          {
            code: '111',
            product_name: 'Banana Chips',
            brands: 'Snacky',
            serving_size: '30g',
            nutriments: { 'energy-kcal_100g': 520, proteins_100g: 2.3, carbohydrates_100g: 58, fat_100g: 33 },
          },
          // same name as a common food, different case: dropped
          { code: '222', product_name: 'BANANA', nutriments: { 'energy-kcal_100g': 90 } },
          // no calories at all: skipped
          { code: '333', product_name: 'Banana Mystery', nutriments: { proteins_100g: 1 } },
          // only the generic energy field
          { code: '444', product_name: 'Banana Bread', nutriments: { 'energy-kcal': 326 } },
        ]),
      )
    })

    it('lists common foods first, then Open Food Facts results', async () => {
      const res = await search('banana')

      expect(res.status).toBe(200)
      expect(res.body.foods.map((f: { name: string }) => f.name)).toEqual(['Banana', 'Banana Chips', 'Banana Bread'])
    })

    it('maps Open Food Facts nutrition per 100 g into the app format', async () => {
      const res = await search('banana')

      expect(res.body.foods[1]).toEqual({
        name: 'Banana Chips',
        brand: 'Snacky',
        servingSize: '30g',
        calories: 520,
        protein: 2.3,
        carbs: 58,
        fat: 33,
      })
    })

    it('falls back to the generic energy field and fills missing values', async () => {
      const res = await search('banana')

      expect(res.body.foods[2]).toEqual({
        name: 'Banana Bread',
        brand: '',
        servingSize: '100g',
        calories: 326,
        protein: null,
        carbs: null,
        fat: null,
      })
    })

    it('sends a User-Agent to Open Food Facts', async () => {
      await search('banana')

      const [, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit]
      expect((init.headers as Record<string, string>)['User-Agent']).toMatch(/^MacroMate\//)
    })
  })

  it('still returns common foods when Open Food Facts is down', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')))

    const res = await search('banana')

    expect(res.status).toBe(200)
    expect(res.body.foods.map((f: { name: string }) => f.name)).toEqual(['Banana'])
  })

  it('still returns common foods when Open Food Facts answers with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('busy', { status: 503 })))

    const res = await search('banana')

    expect(res.body.foods.map((f: { name: string }) => f.name)).toEqual(['Banana'])
  })

  it('gives up on Open Food Facts after 5 seconds and returns common foods', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    // A search that never answers until it is aborted
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(new Error('aborted')))),
      ),
    )

    const pending = search('banana').then((res) => res)
    await vi.waitFor(() => expect(fetch).toHaveBeenCalled())
    await vi.advanceTimersByTimeAsync(5000)
    const res = await pending

    expect(res.status).toBe(200)
    expect(res.body.foods.map((f: { name: string }) => f.name)).toEqual(['Banana'])
  })
})
