<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { SignIn, useSignUp } from '@clerk/vue'

const router = useRouter()
const { isLoaded, signUp, setActive } = useSignUp()

const guestLoading = ref(false)
const guestError = ref('')

function randomGuestCredentials() {
  const id = Math.random().toString(36).slice(2, 10)
  const password = `Gx${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 6)}!9`
  return { username: `guest_${id}`, password }
}

async function continueAsGuest() {
  if (!isLoaded.value || !signUp.value || !setActive.value) return
  guestLoading.value = true
  guestError.value = ''
  try {
    const { username, password } = randomGuestCredentials()
    const result = await signUp.value.create({ username, password })
    if (result.status === 'complete' && result.createdSessionId) {
      await setActive.value({ session: result.createdSessionId })
      router.push('/')
    } else {
      guestError.value = 'Guest mode is not available right now — try signing up instead.'
    }
  } catch (e: any) {
    guestError.value = e?.errors?.[0]?.message ?? 'Could not start a guest session.'
  } finally {
    guestLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
    <h1 class="text-2xl font-bold text-purple-900 text-center mb-1">MacroMate</h1>
    <p class="text-gray-400 text-center text-sm mb-6">Track your nutrition</p>
    <SignIn sign-up-url="/sign-up" :fallback-redirect-url="'/'" />

    <button
      class="mt-4 px-4 py-2 text-sm font-medium text-gray-500 hover:text-emerald-600 transition-colors disabled:opacity-50"
      :disabled="guestLoading || !isLoaded"
      @click="continueAsGuest"
    >{{ guestLoading ? 'Setting up your guest session...' : 'Continue as Guest' }}</button>
    <p v-if="guestError" class="text-red-500 text-xs text-center mt-1 max-w-xs">{{ guestError }}</p>
  </div>
</template>
