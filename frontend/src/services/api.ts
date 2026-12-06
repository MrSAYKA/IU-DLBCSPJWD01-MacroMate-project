import { getToken } from '@clerk/vue'

// Vite proxies /api to the backend (see vite.config.ts)
const BASE_URL = '/api'

// Adds the Clerk session token so the backend knows who the user is
async function getHeaders(): Promise<HeadersInit> {
  const token = await getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

// Wrapper around fetch: throws with the server's error message when the response isn't ok
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...(await getHeaders()), ...(options.headers ?? {}) },
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error((error as any).error ?? 'Request failed')
  }
  return res.json() as Promise<T>
}

// One function per backend endpoint, grouped by resource
export const api = {
  food: {
    search: (q: string) =>
      request<{ foods: FoodItem[] }>(`/food/search?q=${encodeURIComponent(q)}`),
  },

  logs: {
    getAll: (date?: string) =>
      request<{ logs: FoodLog[] }>(`/logs${date ? `?date=${date}` : ''}`),
    add: (entry: Omit<FoodLog, 'id'>) =>
      request<{ id: number }>('/logs', { method: 'POST', body: JSON.stringify(entry) }),
    delete: (id: number) =>
      request<{ success: boolean }>(`/logs/${id}`, { method: 'DELETE' }),
    summary: (date?: string) =>
      request<MacroSummary>(`/logs/summary${date ? `?date=${date}` : ''}`),
    // Daily totals between two local dates (inclusive). Days without entries are left out.
    history: (from: string, to: string) =>
      request<{ days: DailyTotals[] }>(`/logs/history?from=${from}&to=${to}`),
  },

  goals: {
    get: () => request<MacroGoals>('/goals'),
    set: (goals: MacroGoals) =>
      request<{ success: boolean }>('/goals', { method: 'PUT', body: JSON.stringify(goals) }),
  },

  mealPlans: {
    getAll: () => request<{ plans: MealPlan[] }>('/meal-plans'),
    create: (name: string, items: MealPlanItem[]) =>
      request<{ id: number }>('/meal-plans', { method: 'POST', body: JSON.stringify({ name, items }) }),
    delete: (id: number) =>
      request<{ success: boolean }>(`/meal-plans/${id}`, { method: 'DELETE' }),
    logToDate: (id: number, date?: string) =>
      request<{ success: boolean; count: number }>(`/meal-plans/${id}/log`, {
        method: 'POST',
        body: JSON.stringify({ date }),
      }),
  },
}

// Search result; nutrition values are per 100 g
export interface FoodItem {
  name: string
  brand: string
  servingSize: string
  calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
}

// Log entry; values are for the whole portion
export interface FoodLog {
  id?: number
  food_name: string
  calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
  quantity: number
  unit: string
  logged_at?: string
}

export interface MacroSummary {
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface DailyTotals extends MacroSummary {
  date: string
}

export interface MacroGoals {
  calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface MealPlanItem {
  id?: number
  meal_type: MealType
  food_name: string
  calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
  quantity: number
  unit: string
}

export interface MealPlan {
  id: number
  name: string
  created_at: string
  items: MealPlanItem[]
}
