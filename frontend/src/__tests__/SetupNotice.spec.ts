import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SetupNotice from '../components/SetupNotice.vue'

describe('SetupNotice', () => {
  it('tells the user which variable to set and where', () => {
    const wrapper = mount(SetupNotice)

    expect(wrapper.text()).toContain('VITE_CLERK_PUBLISHABLE_KEY')
    expect(wrapper.text()).toContain('frontend/.env')
  })
})
