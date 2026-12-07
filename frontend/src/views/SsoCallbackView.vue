<script setup lang="ts">
// Google, GitHub and GitLab send the browser back here. Clerk's callback component finishes
// signing in (or signing up a new user) and then moves on to the dashboard.
import { AuthenticateWithRedirectCallback } from '@clerk/vue'
</script>

<template>
  <div class="min-h-screen bg-chalk grid place-items-center p-6">
    <p class="text-muted font-semibold" role="status">Signing you in…</p>
    <AuthenticateWithRedirectCallback
      sign-in-url="/auth"
      sign-up-url="/sign-up"
      sign-in-fallback-redirect-url="/"
      sign-up-fallback-redirect-url="/"
    />
  </div>
</template>
