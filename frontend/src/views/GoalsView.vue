<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api } from '../services/api'
import PlateIcon from '../components/PlateIcon.vue'
import { PLATE_COLORS } from '../utils/plates'

const calories = ref<number | null>(null)
const protein = ref<number | null>(null)
const carbs = ref<number | null>(null)
const fat = ref<number | null>(null)

const saving = ref(false)
const saved = ref(false)
// Shown under the fields when the goals can't be saved
const error = ref('')

// Fill the form with the saved goals
onMounted(async () => {
  const goals = await api.goals.get()
  calories.value = goals.calories
  protein.value = goals.protein
  carbs.value = goals.carbs
  fat.value = goals.fat
})

async function save() {
  error.value = ''
  // min="0" only stops the arrows; a negative number can still be typed in
  if (fields.some((f) => typeof f.model.value === 'number' && f.model.value < 0)) {
    error.value = "Goals can't be negative. Leave a field blank for no goal."
    return
  }
  saving.value = true
  try {
    // empty fields are saved as null (no goal)
    await api.goals.set({
      calories: calories.value || null,
      protein: protein.value || null,
      carbs: carbs.value || null,
      fat: fat.value || null,
    })
    saved.value = true
    // show "Saved!" for 2 seconds
    setTimeout(() => { saved.value = false }, 2000)
  } catch (e) {
    // api.ts throws with the server's error message
    error.value = `Your goals were not saved. ${e instanceof Error ? e.message : 'Please try again.'}`
  } finally {
    saving.value = false
  }
}

const fields = [
  { key: 'calories' as const, label: 'Calories', unit: 'kcal', model: calories },
  { key: 'protein'  as const, label: 'Protein',  unit: 'g',    model: protein  },
  { key: 'carbs'    as const, label: 'Carbs',    unit: 'g',    model: carbs    },
  { key: 'fat'      as const, label: 'Fat',      unit: 'g',    model: fat      },
]
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-12">
    <h1 class="page-title">Daily goals</h1>
    <p class="text-muted font-medium mt-1 mb-6 max-w-[60ch]">
      Set your daily targets. Leave a field blank to track that macro without a goal.
    </p>

    <section class="panel p-5 md:p-8">
      <!-- One field per row on phones, 2x2 on tablets, one row on desktop -->
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="f in fields" :key="f.key">
          <label :for="`goal-${f.key}`" class="flex items-center gap-2 text-sm font-semibold text-muted mb-2">
            <PlateIcon :color="PLATE_COLORS[f.key]" />
            {{ f.label }} <span class="font-normal">({{ f.unit }})</span>
          </label>
          <input
            :id="`goal-${f.key}`"
            v-model.number="f.model.value"
            type="number"
            min="0"
            placeholder="No goal set"
            class="field text-lg! font-bold"
          />
        </div>
      </div>

      <p v-if="error" role="alert" class="mt-6 p-3 rounded-lg bg-[#fbe9e7] text-danger text-sm">{{ error }}</p>

      <div class="mt-8 flex md:justify-end">
        <button
          :disabled="saving"
          class="btn w-full md:w-auto md:px-10"
          :class="saved ? 'bg-[#e3f1e9] text-plate-green' : 'btn-primary'"
          @click="save"
        >
          {{ saved ? 'Saved!' : saving ? 'Saving...' : 'Save goals' }}
        </button>
      </div>
    </section>
  </div>
</template>
