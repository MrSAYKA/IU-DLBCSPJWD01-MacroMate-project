// Regression: ISSUE-002 — "Today" used the UTC date, so late-night entries landed on the wrong day
process.env.TZ = 'Europe/Berlin'

import { describe, it, expect } from 'vitest'
import { localDate, localDateTime } from '../utils/localDate'

describe('localDate', () => {
  it('uses the local calendar day, not the UTC day', () => {
    // 00:30 in Berlin on 16 Nov is still 15 Nov in UTC.
    const justAfterMidnight = new Date(2026, 10, 16, 0, 30)
    expect(localDate(justAfterMidnight)).toBe('2026-11-16')
  })

  it('pads month and day', () => {
    expect(localDate(new Date(2026, 0, 5, 12))).toBe('2026-01-05')
  })
})

describe('localDateTime', () => {
  it('stamps the chosen day with the current local time', () => {
    const now = new Date(2026, 10, 16, 0, 30, 7)
    expect(localDateTime('2026-11-10', now)).toBe('2026-11-10 00:30:07')
  })
})
