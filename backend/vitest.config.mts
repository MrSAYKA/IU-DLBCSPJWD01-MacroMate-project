import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.ts'],
    setupFiles: ['tests/setup.ts'],
    // Each test file gets its own in-memory database, created fresh when the app is imported.
    // The dummy secret key selects Clerk's middleware, which tests/setup.ts replaces.
    env: { DB_PATH: ':memory:', CLERK_SECRET_KEY: 'sk_test_unit_tests' },
  },
})
