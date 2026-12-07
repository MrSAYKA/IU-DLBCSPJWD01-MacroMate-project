<script setup lang="ts">
// Guest sign-in: creates a throwaway account with a random username and password,
// so each visitor gets their own private data without signing up.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSignUp } from '@clerk/vue'
import { readClerkError } from '../utils/clerkErrors'

const router = useRouter()
const { isLoaded, signUp, setActive } = useSignUp()
const loading = ref(false)
const error = ref('')

function randomGuestCredentials() {
  const id = Math.random().toString(36).slice(2, 10)
  const pass = `Gx${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 6)}!9`
  return { username: `guest_${id}`, password: pass }
}

async function continueAsGuest() {
  if (!isLoaded.value || !signUp.value || !setActive.value) return
  loading.value = true
  error.value = ''
  try {
    const result = await signUp.value.create(randomGuestCredentials())
    if (result.status === 'complete' && result.createdSessionId) {
      await setActive.value({ session: result.createdSessionId })
      router.push('/')
    } else {
      error.value = 'Guest mode is not available right now. Create an account instead.'
    }
  } catch (e) {
    error.value = readClerkError(e, 'Could not start a guest session.').form || 'Could not start a guest session.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
    <div>
      <p class="font-bold text-[15px]">Just looking around?</p>
      <p class="text-sm text-muted mt-0.5">Try it as a guest. You can't sign back in after logging out.</p>
    </div>
    <button
      type="button"
      class="btn shrink-0 bg-white border-[1.5px] border-steel-dark hover:border-rubber px-4!"
      :disabled="loading || !isLoaded"
      @click="continueAsGuest"
    >{{ loading ? 'Starting…' : 'Try as guest' }}</button>
  </div>
  <p v-if="error" role="alert" class="text-danger text-sm mt-3">{{ error }}</p>
</template>
