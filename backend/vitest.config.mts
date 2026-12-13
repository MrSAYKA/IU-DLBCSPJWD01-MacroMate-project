import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.ts'],
    setupFiles: ['tests/setup.ts'],
    // Each test file gets its own in-memory database, created fresh when the app is imported
    env: { DB_PATH: ':memory:' },
  },
})
