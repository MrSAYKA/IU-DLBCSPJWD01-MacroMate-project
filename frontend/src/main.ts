import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { clerkPlugin } from '@clerk/vue'

import App from './App.vue'
import SetupNotice from './components/SetupNotice.vue'
import router from './router'
import { isValidPublishableKey } from './utils/clerkKey'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

// Start the app only when the Clerk key is set
if (isValidPublishableKey(publishableKey)) {
  const app = createApp(App)

  app.use(createPinia())
  app.use(clerkPlugin, { publishableKey })
  app.use(router)

  app.mount('#app')
} else {
  // Without a valid key the Clerk plugin throws before the app mounts, which leaves a blank
  // page. Show setup instructions instead.
  createApp(SetupNotice).mount('#app')
}
