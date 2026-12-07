<script setup lang="ts">
// Sign-in page. Our own form on top of Clerk's sign-in API (useSignIn), so it matches the app.
// Accounts use a username and password; GitHub, GitLab and Google work through SocialSignIn.
// Accounts with two-step verification get a second step for the code.
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSignIn } from '@clerk/vue'
import AuthLayout from '../components/AuthLayout.vue'
import AuthCard from '../components/AuthCard.vue'
import GuestSignIn from '../components/GuestSignIn.vue'
import PasswordInput from '../components/PasswordInput.vue'
import SocialSignIn from '../components/SocialSignIn.vue'
import { readClerkError, type FormErrors } from '../utils/clerkErrors'

const router = useRouter()
const { isLoaded, signIn, setActive } = useSignIn()

const username = ref('')
const password = ref('')
const code = ref('')
const step = ref<'credentials' | 'code'>('credentials')
const codeStrategy = ref<'totp' | 'phone_code' | 'email_code' | 'backup_code'>('totp')
const submitting = ref(false)
const errors = ref<FormErrors>({ fields: {}, form: '' })

const codeHint = computed(() =>
  codeStrategy.value === 'totp'
    ? 'Enter the 6-digit code from your authenticator app.'
    : codeStrategy.value === 'phone_code'
      ? 'We sent a code to your phone. Enter it below.'
      : 'We sent a code to your email. Enter it below.',
)

async function finish(sessionId: string | null) {
  if (!sessionId || !setActive.value) return
  await setActive.value({ session: sessionId })
  router.push('/')
}

// Pick the second step Clerk offers, preferring an authenticator app; send a code if needed
async function startCodeStep() {
  const factors = (signIn.value?.supportedSecondFactors ?? []) as any[]
  const factor = factors.find((f) => f.strategy === 'totp') ?? factors.find((f) => f.strategy === 'phone_code') ?? factors.find((f) => f.strategy === 'email_code')
  if (!factor) {
    errors.value.form = 'This account needs a sign-in step this page does not support yet.'
    return
  }
  codeStrategy.value = factor.strategy
  if (factor.strategy !== 'totp') await signIn.value!.prepareSecondFactor(factor)
  step.value = 'code'
}

async function submitCredentials() {
  if (!isLoaded.value || !signIn.value) return
  errors.value = { fields: {}, form: '' }
  if (!username.value.trim()) errors.value.fields.identifier = 'Enter your username.'
  if (!password.value) errors.value.fields.password = 'Enter your password.'
  if (Object.keys(errors.value.fields).length) return
  submitting.value = true
  try {
    const attempt = await signIn.value.create({ identifier: username.value.trim(), password: password.value })
    const status = attempt.status as string
    if (status === 'complete') await finish(attempt.createdSessionId)
    else if (status === 'needs_second_factor' || status === 'needs_client_trust') await startCodeStep()
    else errors.value.form = 'Sign-in could not be finished. Check your username and password.'
  } catch (e) {
    errors.value = readClerkError(e)
  } finally {
    submitting.value = false
  }
}

async function submitCode() {
  if (!signIn.value) return
  errors.value = { fields: {}, form: '' }
  if (!code.value.trim()) {
    errors.value.fields.code = 'Enter the code.'
    return
  }
  submitting.value = true
  try {
    const attempt = await signIn.value.attemptSecondFactor({ strategy: codeStrategy.value, code: code.value.trim() } as any)
    if (attempt.status === 'complete') await finish(attempt.createdSessionId)
    else errors.value.form = 'That code did not finish signing in. Try again.'
  } catch (e) {
    errors.value = readClerkError(e)
  } finally {
    submitting.value = false
  }
}

function backToCredentials() {
  step.value = 'credentials'
  code.value = ''
  errors.value = { fields: {}, form: '' }
}
</script>

<template>
  <AuthLayout>
    <AuthCard labelledby="signin-title" :tabs="step === 'credentials'">
      <template v-if="step === 'credentials'">
        <h2 id="signin-title" class="page-title text-[1.75rem]!">Welcome back</h2>
        <p class="text-muted mt-1.5 mb-7">Sign in to see today's macros.</p>

        <form novalidate @submit.prevent="submitCredentials">
          <label for="signin-username" class="block text-sm font-bold mb-1.5">Username</label>
          <input
            id="signin-username"
            v-model="username"
            type="text"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            required
            class="field h-12"
            :aria-invalid="!!errors.fields.identifier || undefined"
            :aria-describedby="errors.fields.identifier ? 'signin-username-error' : undefined"
          />
          <p v-if="errors.fields.identifier" id="signin-username-error" class="text-danger text-sm mt-1.5">{{ errors.fields.identifier }}</p>

          <label for="signin-password" class="block text-sm font-bold mt-5 mb-1.5">Password</label>
          <PasswordInput
            id="signin-password"
            v-model="password"
            autocomplete="current-password"
            :invalid="!!errors.fields.password"
            :describedby="errors.fields.password ? 'signin-password-error' : undefined"
          />
          <p v-if="errors.fields.password" id="signin-password-error" class="text-danger text-sm mt-1.5">{{ errors.fields.password }}</p>

          <p v-if="errors.form" role="alert" class="mt-5 p-3 rounded-lg bg-[#fbe9e7] text-danger text-sm">{{ errors.form }}</p>

          <button type="submit" class="btn btn-primary w-full h-12 mt-7" :disabled="submitting || !isLoaded">
            {{ submitting ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <div class="flex items-center gap-3 mt-6 mb-4 text-sm text-muted" aria-hidden="true">
          <span class="h-px flex-1 bg-line" />or continue with<span class="h-px flex-1 bg-line" />
        </div>
        <SocialSignIn mode="signIn" @error="(m) => (errors.form = m)" />
      </template>

      <template v-else>
        <h2 id="signin-title" class="page-title text-[1.75rem]!">Check your code</h2>
        <p class="text-muted mt-1.5 mb-7">{{ codeHint }}</p>
        <form novalidate @submit.prevent="submitCode">
          <label for="signin-code" class="block text-sm font-bold mb-1.5">Code</label>
          <input
            id="signin-code"
            v-model="code"
            type="text"
            inputmode="numeric"
            autocomplete="one-time-code"
            required
            class="field h-12 text-lg! tracking-[0.3em]"
            :aria-invalid="!!errors.fields.code || undefined"
            :aria-describedby="errors.fields.code ? 'signin-code-error' : undefined"
          />
          <p v-if="errors.fields.code" id="signin-code-error" class="text-danger text-sm mt-1.5">{{ errors.fields.code }}</p>
          <p v-if="errors.form" role="alert" class="mt-5 p-3 rounded-lg bg-[#fbe9e7] text-danger text-sm">{{ errors.form }}</p>
          <button type="submit" class="btn btn-primary w-full h-12 mt-7" :disabled="submitting">
            {{ submitting ? 'Checking…' : 'Continue' }}
          </button>
          <button type="button" class="btn w-full mt-2 text-muted hover:text-rubber" @click="backToCredentials">Back</button>
        </form>
      </template>

      <template v-if="step === 'credentials'" #footer>
        <GuestSignIn />
      </template>
    </AuthCard>
  </AuthLayout>
</template>
