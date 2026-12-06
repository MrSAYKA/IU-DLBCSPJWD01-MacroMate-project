import { Router } from 'express'
import { matchCommonFoods } from '../data/commonFoods'

const router = Router()

// Open Food Facts asks clients to send a User-Agent
const USER_AGENT = 'MacroMate/1.0 (student project, IU DLBCSPJWD01)'

// Returns null on timeout or any error so a slow request doesn't break the search
async function fetchJson(url: string, timeoutMs: number): Promise<any | null> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': USER_AGENT } })
    if (!res.ok) return null
    return await res.json().catch(() => null)
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

interface SearchHit {
  code: string
  product_name: string
  brands?: string
}

// Search endpoint only returns names and barcodes, no nutrition data
async function findCandidates(query: string): Promise<SearchHit[]> {
  const url =
    `https://search.openfoodfacts.org/search` +
    `?q=${encodeURIComponent(query)}&page_size=16&fields=code,product_name,brands`

  const data = await fetchJson(url, 5000)
  const hits = (data?.hits ?? []) as any[]

  return hits
    .filter((h) => h.code && h.product_name)
    .map((h) => ({ code: h.code, product_name: h.product_name, brands: h.brands }))
}

// Looks up one product by barcode. Values are per 100 g.
// Products without calories are skipped.
async function fetchNutrition(hit: SearchHit) {
  const url =
    `https://world.openfoodfacts.org/api/v2/product/${hit.code}.json` +
    `?fields=product_name,nutriments,brands,serving_size`

  const data = await fetchJson(url, 4000)
  const product = data?.product
  if (!product) return null

  // some products only have the generic energy field
  const kcal = product.nutriments?.['energy-kcal_100g'] ?? product.nutriments?.['energy-kcal']
  if (kcal == null) return null

  return {
    name: product.product_name || hit.product_name,
    brand: (Array.isArray(hit.brands) ? hit.brands.join(', ') : product.brands || hit.brands) ?? '',
    servingSize: product.serving_size ?? '100g',
    calories: kcal,
    protein: product.nutriments?.['proteins_100g'] ?? null,
    carbs: product.nutriments?.['carbohydrates_100g'] ?? null,
    fat: product.nutriments?.['fat_100g'] ?? null,
  }
}

async function searchOpenFoodFacts(query: string) {
  try {
    const candidates = await findCandidates(query)
    if (candidates.length === 0) return []

    // lookups run in parallel, failed ones are ignored
    const results = await Promise.allSettled(candidates.map(fetchNutrition))

    return results
      .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof fetchNutrition>>> => r.status === 'fulfilled')
      .map((r) => r.value)
      .filter((v): v is NonNullable<typeof v> => v !== null)
  } catch {
    return []
  }
}

// GET /api/food/search?q=...
// Built-in foods first, then Open Food Facts results without duplicate names.
router.get('/search', async (req, res) => {
  const query = req.query.q as string
  if (!query) {
    res.status(400).json({ error: 'Query parameter q is required' })
    return
  }

  const commonMatches = matchCommonFoods(query)
  const offResults = await searchOpenFoodFacts(query)

  const seen = new Set(commonMatches.map((f) => f.name.toLowerCase()))
  const merged = [...commonMatches, ...offResults.filter((f) => !seen.has(f.name.toLowerCase()))]

  res.json({ foods: merged })
})

export default router
