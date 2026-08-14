<script setup lang="ts">
const tiles = [
  {
    to: '/track',
    label: 'Track Your Food',
    description: 'Log meals and see today\'s macros',
    color: 'border-emerald-100 hover:border-emerald-300',
  },
  {
    to: '/meal-plans',
    label: 'Meal Plans',
    description: 'Build reusable day templates',
    color: 'border-purple-100 hover:border-purple-300',
  },
]
</script>

<template>
  <div class="max-w-lg mx-auto p-4 pb-8">
    <h2 class="text-lg font-semibold text-gray-700 mb-5 mt-1">What do you want to do?</h2>

    <div class="grid grid-cols-2 gap-4">
      <RouterLink
        v-for="tile in tiles"
        :key="tile.to"
        :to="tile.to"
        class="bg-white rounded-2xl border-2 p-6 flex flex-col items-center justify-center text-center gap-1 transition-colors shadow-sm"
        :class="tile.color"
      >
        <span class="font-semibold text-gray-700">{{ tile.label }}</span>
        <span class="text-xs text-gray-400">{{ tile.description }}</span>
      </RouterLink>
    </div>
  </div>
</template>
