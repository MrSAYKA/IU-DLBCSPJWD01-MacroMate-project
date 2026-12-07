// Regression: ISSUE-001 — adding food while viewing an earlier day saved it to today
// Regression: ISSUE-004 — an empty, zero or negative amount could be added
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const egg = { name: 'Egg', brand: 'Common foods', servingSize: '100g', calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5 }

const api = vi.hoisted(() => ({
  food: { search: vi.fn() },
  logs: { getAll: vi.fn(), add: vi.fn(), delete: vi.fn(), summary: vi.fn() },
  goals: { get: vi.fn(), set: vi.fn() },
}))
vi.mock('../services/api', () => ({ api }))

import TrackView from '../views/TrackView.vue'

async function openAddForm() {
  const wrapper = mount(TrackView)
  await flushPromises()
  await wrapper.find('input[type="text"]').setValue('egg')
  await vi.advanceTimersByTimeAsync(400)
  await flushPromises()
  await wrapper.find('button[aria-expanded]').trigger('click')
  return wrapper
}

const addButton = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('button').find((b) => b.text() === 'Add')!

describe('TrackView adding food', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    api.food.search.mockResolvedValue({ foods: [egg] })
    api.logs.getAll.mockResolvedValue({ logs: [] })
    api.logs.summary.mockResolvedValue({ calories: 0, protein: 0, carbs: 0, fat: 0 })
    api.logs.add.mockResolvedValue({ id: 1 })
    api.goals.get.mockResolvedValue({ calories: null, protein: null, carbs: null, fat: null })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('logs the entry on the day being viewed', async () => {
    const wrapper = mount(TrackView)
    await flushPromises()
    await wrapper.find('input[type="date"]').setValue('2026-11-10')
    await flushPromises()
    await wrapper.find('input[type="text"]').setValue('egg')
    await vi.advanceTimersByTimeAsync(400)
    await flushPromises()
    await wrapper.find('button[aria-expanded]').trigger('click')
    await addButton(wrapper).trigger('click')
    await flushPromises()

    expect(api.logs.add).toHaveBeenCalledTimes(1)
    expect(api.logs.add.mock.calls[0]![0].logged_at).toMatch(/^2026-11-10 \d{2}:\d{2}:\d{2}$/)
  })

  it.each([0, -50, ''])('does not add an amount of %j grams', async (amount) => {
    const wrapper = await openAddForm()
    await wrapper.find('input[type="number"]').setValue(amount)

    expect(addButton(wrapper).attributes('disabled')).toBeDefined()
    await addButton(wrapper).trigger('click')
    await flushPromises()
    expect(api.logs.add).not.toHaveBeenCalled()
  })
})
