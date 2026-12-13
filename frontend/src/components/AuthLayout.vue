<script setup lang="ts">
// Shared layout for the sign-in and sign-up pages: a black panel with the name and a loaded
// barbell, and the form on the light side. On phones the brand panel shrinks to a short header.
import BarbellLoad from './BarbellLoad.vue'
import SiteCredit from './SiteCredit.vue'
import { PLATE_COLORS } from '../utils/plates'

// Fixed example loads for the picture only; they are not user data.
const plates = [
  { key: 'calories', label: 'Calories', color: PLATE_COLORS.calories, percent: 100 },
  { key: 'protein', label: 'Protein', color: PLATE_COLORS.protein, percent: 82 },
  { key: 'carbs', label: 'Carbs', color: PLATE_COLORS.carbs, percent: 60 },
  { key: 'fat', label: 'Fat', color: PLATE_COLORS.fat, percent: 40 },
]

const features = ['Log any food by the gram', 'Set daily calorie and macro goals', 'Reuse meal plans in one click']
</script>

<template>
  <div class="min-h-screen bg-chalk lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
    <!-- Brand panel -->
    <section class="bg-rubber text-white px-5 py-5 sm:px-8 sm:py-8 lg:px-14 lg:py-14 flex flex-col">
      <div class="flex items-center gap-2 font-black uppercase tracking-wide text-lg">
        <img src="/logo-plate.svg" alt="" class="w-6 h-6" />
        MacroMate
      </div>

      <div class="lg:my-auto">
        <h1 class="mt-4 sm:mt-6 lg:mt-0 font-black uppercase leading-[0.95] text-[1.75rem] sm:text-[2.5rem] lg:text-[4.5rem] tracking-tight [word-spacing:0.12em]">
          Track your<br />nutrition
        </h1>
        <div class="hidden sm:block mt-6 lg:mt-12 max-w-xl -mx-2">
          <BarbellLoad :plates="plates" decorative />
        </div>
        <ul class="hidden lg:flex flex-col gap-3 mt-10 text-[17px] text-[#d6d3cd]">
          <li v-for="f in features" :key="f" class="flex items-center gap-3">
            <span class="w-4 h-0.5 bg-steel" aria-hidden="true" />
            {{ f }}
          </li>
        </ul>
      </div>
    </section>

    <!-- Form side -->
    <main class="px-4 py-6 sm:py-10 lg:py-14 flex flex-col items-center justify-center">
      <slot />
      <SiteCredit class="mt-8 text-center" />
    </main>
  </div>
</template>
