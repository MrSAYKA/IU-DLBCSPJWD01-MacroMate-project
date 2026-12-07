// Turns an error thrown by Clerk into messages for the sign-in and sign-up forms.
// Clerk API errors carry a list of { code, message, longMessage, meta: { paramName } };
// paramName says which field the error belongs to (identifier, username, password, code).
import { isClerkAPIResponseError } from '@clerk/vue/errors'

export interface FormErrors {
  fields: Record<string, string>
  form: string
}

export function readClerkError(err: unknown, fallback = 'Something went wrong. Please try again.'): FormErrors {
  const result: FormErrors = { fields: {}, form: '' }
  if (isClerkAPIResponseError(err)) {
    for (const e of err.errors) {
      const text = e.longMessage || e.message
      const field = e.meta?.paramName
      if (field && !result.fields[field]) result.fields[field] = text
      else if (!result.form) result.form = text
    }
    if (!result.form && Object.keys(result.fields).length === 0) result.form = fallback
    return result
  }
  result.form = err instanceof Error && err.message ? err.message : fallback
  return result
}
