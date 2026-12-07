<script setup lang="ts">
// Sign-up page. Our own form on top of Clerk's sign-up API (useSignUp).
// This Clerk instance signs people up with a username and password, so there is no email code step.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSignUp } from '@clerk/vue'
import AuthLayout from '../components/AuthLayout.vue'
import AuthCard from '../components/AuthCard.vue'
import GuestSignIn from '../components/GuestSignIn.vue'
import PasswordInput from '../components/PasswordInput.vue'
import SocialSignIn from '../components/SocialSignIn.vue'
import { readClerkError, type FormErrors } from '../utils/clerkErrors'

const router = useRouter()
const { isLoaded, signUp, setActive } = useSignUp()

const username = ref('')
const password = ref('')
const submitting = ref(false)
const errors = ref<FormErrors>({ fields: {}, form: '' })

async function submit() {
  if (!isLoaded.value || !signUp.value || !setActive.value) return
  errors.value = { fields: {}, form: '' }
  if (!username.value.trim()) errors.value.fields.username = 'Choose a username.'
  if (password.value.length < 8) errors.value.fields.password = 'Use at least 8 characters.'
  if (Object.keys(errors.value.fields).length) return
  submitting.value = true
  try {
    const result = await signUp.value.create({ username: username.value.trim(), password: password.value })
    if (result.status === 'complete' && result.createdSessionId) {
      await setActive.value({ session: result.createdSessionId })
      router.push('/')
    } else {
      // Clerk wants more details than this form asks for (a setting changed in the Clerk dashboard)
      errors.value.form = `Sign-up needs more details: ${result.missingFields.join(', ') || 'unknown'}.`
    }
  } catch (e) {
    errors.value = readClerkError(e)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AuthLayout>
    <AuthCard labelledby="signup-title">
      <h2 id="signup-title" class="page-title text-[1.75rem]!">Start your log</h2>
      <p class="text-muted mt-1.5 mb-7">Free, private, and set up in a minute.</p>

      <form novalidate @submit.prevent="submit">
        <label for="signup-username" class="block text-sm font-bold mb-1.5">Username</label>
        <input
          id="signup-username"
          v-model="username"
          type="text"
          autocomplete="username"
          autocapitalize="none"
          spellcheck="false"
          required
          class="field h-12"
          aria-describedby="signup-username-hint"
          :aria-invalid="!!errors.fields.username || undefined"
        />
        <p v-if="errors.fields.username" id="signup-username-hint" class="text-danger text-sm mt-1.5">{{ errors.fields.username }}</p>
        <p v-else id="signup-username-hint" class="text-muted text-sm mt-1.5">Letters, numbers, - and _ only.</p>

        <label for="signup-password" class="block text-sm font-bold mt-5 mb-1.5">Password</label>
        <PasswordInput
          id="signup-password"
          v-model="password"
          autocomplete="new-password"
          describedby="signup-password-hint"
          :invalid="!!errors.fields.password"
        />
        <p v-if="errors.fields.password" id="signup-password-hint" class="text-danger text-sm mt-1.5">{{ errors.fields.password }}</p>
        <p v-else id="signup-password-hint" class="text-muted text-sm mt-1.5">At least 8 characters.</p>

        <p v-if="errors.form" role="alert" class="mt-5 p-3 rounded-lg bg-[#fbe9e7] text-danger text-sm">{{ errors.form }}</p>

        <button type="submit" class="btn btn-primary w-full h-12 mt-7" :disabled="submitting || !isLoaded">
          {{ submitting ? 'Creating your account…' : 'Create account' }}
        </button>
      </form>

      <div class="flex items-center gap-3 mt-6 mb-4 text-sm text-muted" aria-hidden="true">
        <span class="h-px flex-1 bg-line" />or continue with<span class="h-px flex-1 bg-line" />
      </div>
      <SocialSignIn mode="signUp" @error="(m) => (errors.form = m)" />

      <template #footer>
        <GuestSignIn />
      </template>
    </AuthCard>
  </AuthLayout>
</template>
