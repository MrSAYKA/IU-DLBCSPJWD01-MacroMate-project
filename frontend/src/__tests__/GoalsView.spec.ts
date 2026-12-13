// The Goals page used to stop without a message when saving failed, e.g. after a negative goal
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const api = vi.hoisted(() => ({
  goals: { get: vi.fn(), set: vi.fn() },
}))
vi.mock('../services/api', () => ({ api }))

import GoalsView from '../views/GoalsView.vue'

async function mountGoals() {
  const wrapper = mount(GoalsView)
  await flushPromises()
  return wrapper
}

const saveButton = (wrapper: Awaited<ReturnType<typeof mountGoals>>) => wrapper.find('button')
const alert = (wrapper: Awaited<ReturnType<typeof mountGoals>>) => wrapper.find('[role="alert"]')

describe('GoalsView saving', () => {
  beforeEach(() => {
    api.goals.get.mockResolvedValue({ calories: 2000, protein: 150, carbs: null, fat: null })
    api.goals.set.mockResolvedValue({ success: true })
  })
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('fills the fields with the saved goals', async () => {
    const wrapper = await mountGoals()

    expect((wrapper.find('#goal-calories').element as HTMLInputElement).value).toBe('2000')
    expect((wrapper.find('#goal-carbs').element as HTMLInputElement).value).toBe('')
  })

  it('saves the goals, with blank fields as null', async () => {
    const wrapper = await mountGoals()
    await wrapper.find('#goal-fat').setValue(70)

    await saveButton(wrapper).trigger('click')
    await flushPromises()

    expect(api.goals.set).toHaveBeenCalledWith({ calories: 2000, protein: 150, carbs: null, fat: 70 })
    expect(saveButton(wrapper).text()).toBe('Saved!')
    expect(alert(wrapper).exists()).toBe(false)
  })

  it('does not send a negative goal and says why', async () => {
    const wrapper = await mountGoals()
    await wrapper.find('#goal-protein').setValue(-5)

    await saveButton(wrapper).trigger('click')
    await flushPromises()

    expect(api.goals.set).not.toHaveBeenCalled()
    expect(alert(wrapper).text()).toMatch(/can't be negative/)
  })

  it("shows the server's error when saving fails", async () => {
    api.goals.set.mockRejectedValue(new Error('calories, protein, carbs and fat must be numbers of 0 or more, or null'))
    const wrapper = await mountGoals()

    await saveButton(wrapper).trigger('click')
    await flushPromises()

    expect(alert(wrapper).text()).toBe(
      'Your goals were not saved. calories, protein, carbs and fat must be numbers of 0 or more, or null',
    )
    expect(saveButton(wrapper).text()).toBe('Save goals')
    expect(saveButton(wrapper).attributes('disabled')).toBeUndefined()
  })

  it('clears the error once saving works', async () => {
    api.goals.set.mockRejectedValueOnce(new Error('Request failed'))
    const wrapper = await mountGoals()
    await saveButton(wrapper).trigger('click')
    await flushPromises()
    expect(alert(wrapper).exists()).toBe(true)

    await saveButton(wrapper).trigger('click')
    await flushPromises()

    expect(alert(wrapper).exists()).toBe(false)
    expect(saveButton(wrapper).text()).toBe('Saved!')
  })
})
