import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { clerkPlugin } from '@clerk/vue'

import App from './App.vue'
import SetupNotice from './components/SetupNotice.vue'
import router from './router'
import { isValidPublishableKey, resolvePublishableKey } from './utils/clerkKey'

// Falls back to the committed demo key when VITE_CLERK_PUBLISHABLE_KEY isn't set
const publishableKey = resolvePublishableKey(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY)

// Start the app only when the Clerk key is valid
if (isValidPublishableKey(publishableKey)) {
  const app = createApp(App)

  app.use(createPinia())
  app.use(clerkPlugin, { publishableKey })
  app.use(router)

  app.mount('#app')
} else {
  // With an invalid key the Clerk plugin throws before the app mounts, which leaves a blank
  // page. Show setup instructions instead.
  createApp(SetupNotice).mount('#app')
}
