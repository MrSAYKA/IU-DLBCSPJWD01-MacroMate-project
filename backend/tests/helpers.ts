import request from 'supertest'
import app from '../src/app'
import db from '../src/database'

export { app, db }

// Requests signed in as the given Clerk user id (see setup.ts)
export function asUser(userId: string) {
  const agent = request(app)
  return {
    get: (url: string) => agent.get(url).set('x-test-user', userId),
    post: (url: string) => agent.post(url).set('x-test-user', userId),
    put: (url: string) => agent.put(url).set('x-test-user', userId),
    delete: (url: string) => agent.delete(url).set('x-test-user', userId),
  }
}

// Requests with no signed-in user
export const signedOut = () => request(app)

// Empties every table, for a beforeEach
export function resetDb() {
  db.exec('DELETE FROM food_logs; DELETE FROM goals; DELETE FROM meal_plan_items; DELETE FROM meal_plans;')
}
