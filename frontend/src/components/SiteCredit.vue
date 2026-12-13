<script setup lang="ts">
// The author credit shown at the bottom of every page. Change the name or link here.
const author = 'Abdelrahman Galal'
const authorUrl = 'https://github.com/MrSAYKA'
const year = new Date().getFullYear()
</script>

<template>
  <p class="text-[13px] text-muted">
    © {{ year }} MacroMate · Designed and built by
    <a
      :href="authorUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="font-semibold text-rubber underline underline-offset-2 decoration-steel hover:decoration-rubber"
    >{{ author }}</a>
  </p>
</template>
