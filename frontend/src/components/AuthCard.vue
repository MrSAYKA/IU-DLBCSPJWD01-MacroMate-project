<script setup lang="ts">
// Card shared by the sign-in and sign-up pages: tabs to switch between them, the form,
// and a footer strip (used for guest sign-in).
withDefaults(defineProps<{ labelledby: string; tabs?: boolean }>(), { tabs: true })

const links = [
  { to: '/auth', label: 'Sign in' },
  { to: '/sign-up', label: 'Create account' },
]
</script>

<template>
  <section class="panel w-full max-w-[420px] overflow-hidden" :aria-labelledby="labelledby">
    <nav v-if="tabs" aria-label="Account" class="grid grid-cols-2 border-b border-line">
      <RouterLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="relative py-4 text-center text-[15px] font-bold text-muted hover:text-rubber transition-colors"
        exact-active-class="text-rubber!"
      >
        {{ l.label }}
        <span
          v-if="$route.path === l.to"
          class="absolute left-6 right-6 -bottom-px h-[3px] rounded-full bg-plate-yellow"
          aria-hidden="true"
        />
      </RouterLink>
    </nav>

    <div class="px-6 pt-7 pb-7 sm:px-8 sm:pt-8">
      <slot />
    </div>

    <div v-if="$slots.footer" class="bg-chalk-deep/60 border-t border-line px-6 py-5 sm:px-8">
      <slot name="footer" />
    </div>
  </section>
</template>
