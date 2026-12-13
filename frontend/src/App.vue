<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useClerk } from '@clerk/vue'
import SiteCredit from './components/SiteCredit.vue'

const route = useRoute()
const clerk = useClerk()

// Every page behind the sign-in guard (see router/index.ts) shows the nav bar; the sign-in and
// sign-up pages never do. This avoids depending on Clerk's own signed-in state, which can lag
// behind or stay "pending" and would leave the bar hidden on an otherwise working page.
const showNav = computed(() => route.meta.requiresAuth === true)

// Page links: in the header row on tablet/desktop, in a second header row on phones
const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/track', label: 'Track' },
  { to: '/meal-plans', label: 'Meal Plans' },
  { to: '/goals', label: 'Goals' },
]

function logout() {
  clerk.value?.signOut({ redirectUrl: '/auth' })
}
</script>

<template>
  <div class="min-h-screen bg-chalk flex flex-col">
    <header v-if="showNav" class="bg-rubber text-white sticky top-0 z-10">
      <div class="max-w-6xl mx-auto px-4 md:px-8 h-14 md:h-16 flex items-center justify-between gap-6">
        <RouterLink to="/" class="flex items-center gap-2 font-black uppercase tracking-wide text-lg -ml-1">
          <img src="/logo-plate.svg" alt="" class="w-6 h-6" />
          MacroMate
        </RouterLink>

        <nav class="hidden md:flex items-center gap-1 h-full" aria-label="Main">
          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="relative h-full flex items-center px-4 text-[15px] font-semibold transition-colors"
            :class="route.path === link.to ? 'text-white' : 'text-[#b5b1aa] hover:text-white'"
            :aria-current="route.path === link.to ? 'page' : undefined"
          >
            {{ link.label }}
            <span v-if="route.path === link.to" class="absolute left-3 right-3 bottom-0 h-1 rounded-t bg-plate-yellow" />
          </RouterLink>
        </nav>

        <button
          class="px-3 py-1.5 -mr-3 md:mr-0 text-sm font-semibold text-[#b5b1aa] hover:text-white transition-colors"
          @click="logout"
        >Logout</button>
      </div>

      <!-- Phones: the same links in a second row under the logo -->
      <nav class="md:hidden px-2 grid grid-cols-4 gap-1" aria-label="Main">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="relative h-10 flex items-center justify-center text-sm font-semibold transition-colors"
          :class="route.path === link.to ? 'text-white' : 'text-[#b5b1aa]'"
          :aria-current="route.path === link.to ? 'page' : undefined"
        >
          {{ link.label }}
          <span v-if="route.path === link.to" class="absolute left-2 right-2 bottom-0 h-1 rounded-t bg-plate-yellow" />
        </RouterLink>
      </nav>
    </header>

    <div class="flex-1">
      <RouterView />
    </div>

    <footer v-if="showNav" class="border-t border-line">
      <SiteCredit class="max-w-6xl mx-auto px-4 md:px-8 py-5" />
    </footer>
  </div>
</template>
