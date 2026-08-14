<script setup lang="ts">
import { SignIn } from '@clerk/vue'
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
    <h1 class="text-2xl font-bold text-purple-900 text-center mb-1">MacroMate</h1>
    <p class="text-gray-400 text-center text-sm mb-6">Track your nutrition</p>
    <SignIn sign-up-url="/sign-up" :fallback-redirect-url="'/'" />
  </div>
</template>
