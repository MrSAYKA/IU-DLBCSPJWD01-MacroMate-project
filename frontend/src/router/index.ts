import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@clerk/vue'
import AuthView from '../views/AuthView.vue'
import SignUpView from '../views/SignUpView.vue'
import HomeView from '../views/HomeView.vue'
import TrackView from '../views/TrackView.vue'
import MealPlansView from '../views/MealPlansView.vue'
import GoalsView from '../views/GoalsView.vue'
import SsoCallbackView from '../views/SsoCallbackView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/auth', component: AuthView },
    { path: '/sign-up', component: SignUpView },
    // Google, GitHub and GitLab return here after sign-in
    { path: '/sso-callback', component: SsoCallbackView },
    { path: '/', component: HomeView, meta: { requiresAuth: true } },
    { path: '/track', component: TrackView, meta: { requiresAuth: true } },
    { path: '/meal-plans', component: MealPlansView, meta: { requiresAuth: true } },
    { path: '/goals', component: GoalsView, meta: { requiresAuth: true } },
  ],
})

// Pages with requiresAuth need a signed-in user
const publicPaths = ['/auth', '/sign-up']

// Redirect signed-out users to the sign-in page, and signed-in users away from it
router.beforeEach(async (to) => {
  const isSignedIn = !!(await getToken())
  if (to.meta.requiresAuth && !isSignedIn) return '/auth'
  if (publicPaths.includes(to.path) && isSignedIn) return '/'
})

export default router
