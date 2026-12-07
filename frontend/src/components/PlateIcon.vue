<script setup lang="ts">
// Small weight-plate glyph that marks a macro next to its label. Decorative.
defineProps<{ color: string }>()
</script>

<template>
  <svg viewBox="0 0 16 16" class="w-3.5 h-3.5 shrink-0" aria-hidden="true">
    <circle cx="8" cy="8" r="7" :fill="color" />
    <circle cx="8" cy="8" r="4.25" fill="none" stroke="rgb(0 0 0 / 0.18)" stroke-width="1" />
    <circle cx="8" cy="8" r="1.75" fill="#fff" />
  </svg>
</template>
