import { describe, expect, it } from 'vitest'
import { ClerkAPIResponseError } from '@clerk/vue/errors'
import { readClerkError } from '../utils/clerkErrors'

function apiError(errors: { code: string; message: string; long_message?: string; meta?: { param_name?: string } }[]) {
  return new ClerkAPIResponseError('request failed', { data: errors, status: 422 })
}

describe('readClerkError', () => {
  it('puts errors with a field name under that field', () => {
    const err = apiError([
      { code: 'form_password_incorrect', message: 'Password is incorrect.', long_message: 'Password is incorrect. Try again.', meta: { param_name: 'password' } },
    ])
    expect(readClerkError(err)).toEqual({ fields: { password: 'Password is incorrect. Try again.' }, form: '' })
  })

  it('puts errors without a field name in the form message', () => {
    const err = apiError([{ code: 'too_many_requests', message: 'Too many requests.' }])
    expect(readClerkError(err)).toEqual({ fields: {}, form: 'Too many requests.' })
  })

  it('uses the fallback for errors that are not from Clerk', () => {
    expect(readClerkError('oops', 'Try again.').form).toBe('Try again.')
    expect(readClerkError(new Error('Network down')).form).toBe('Network down')
  })
})
