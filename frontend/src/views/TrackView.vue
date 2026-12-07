<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { api, type FoodItem, type FoodLog, type MacroSummary, type MacroGoals } from '../services/api'
import { localDate, localDateTime } from '../utils/localDate'
import IconX from '../components/IconX.vue'
import PlateIcon from '../components/PlateIcon.vue'
import { PLATE_COLORS } from '../utils/plates'
import { cleanResults } from '../utils/foods'

const today = localDate()
const date = ref(today)

const summary = ref<MacroSummary>({ calories: 0, protein: 0, carbs: 0, fat: 0 })
const goals = ref<MacroGoals>({ calories: null, protein: null, carbs: null, fat: null })
const logs = ref<FoodLog[]>([])

const searchQuery = ref('')
const searchResults = ref<FoodItem[]>([])
const selectedFood = ref<FoodItem | null>(null)
const grams = ref(100)
const searching = ref(false)
const adding = ref(false)
const validGrams = computed(() => typeof grams.value === 'number' && grams.value > 0)

let searchTimer: ReturnType<typeof setTimeout> | null = null

// Reload totals, goals and entries for the selected date
async function loadData() {
  const [s, g, l] = await Promise.all([
    api.logs.summary(date.value),
    api.goals.get(),
    api.logs.getAll(date.value),
  ])
  summary.value = s
  goals.value = g
  logs.value = l.logs
}

onMounted(loadData)
watch(date, loadData)

// Search 400 ms after the user stops typing instead of on every key
watch(searchQuery, (q) => {
  selectedFood.value = null
  if (searchTimer) clearTimeout(searchTimer)
  if (!q.trim()) {
    searchResults.value = []
    return
  }
  searchTimer = setTimeout(async () => {
    searching.value = true
    try {
      const { foods } = await api.food.search(q)
      searchResults.value = cleanResults(foods)
    } finally {
      searching.value = false
    }
  }, 400)
})

function selectFood(food: FoodItem) {
  selectedFood.value = selectedFood.value === food ? null : food
  grams.value = 100
}

// Converts the per-100 g values to the chosen amount and logs it on the selected date
async function addFood(food: FoodItem) {
  if (!validGrams.value) return
  adding.value = true
  try {
    const g = grams.value
    await api.logs.add({
      food_name: food.name,
      calories: food.calories !== null ? +(food.calories / 100 * g).toFixed(1) : null,
      protein: food.protein !== null ? +(food.protein / 100 * g).toFixed(1) : null,
      carbs: food.carbs !== null ? +(food.carbs / 100 * g).toFixed(1) : null,
      fat: food.fat !== null ? +(food.fat / 100 * g).toFixed(1) : null,
      quantity: 1,
      unit: `${g}g`,
      logged_at: localDateTime(date.value),
    })
    searchQuery.value = ''
    searchResults.value = []
    selectedFood.value = null
    await loadData()
  } finally {
    adding.value = false
  }
}

async function deleteLog(id: number) {
  await api.logs.delete(id)
  await loadData()
}

interface MacroRow {
  key: string
  label: string
  unit: string
  value: number
  goal: number | null
  color: string
}

const macros = computed<MacroRow[]>(() => [
  { key: 'calories', label: 'Calories', unit: 'kcal', value: summary.value.calories, goal: goals.value.calories, color: PLATE_COLORS.calories },
  { key: 'protein',  label: 'Protein',  unit: 'g',    value: summary.value.protein,  goal: goals.value.protein,  color: PLATE_COLORS.protein },
  { key: 'carbs',    label: 'Carbs',    unit: 'g',    value: summary.value.carbs,    goal: goals.value.carbs,    color: PLATE_COLORS.carbs },
  { key: 'fat',      label: 'Fat',      unit: 'g',    value: summary.value.fat,      goal: goals.value.fat,      color: PLATE_COLORS.fat },
])

// Progress bar width in percent, capped at 100
function progress(value: number, goal: number | null) {
  if (!goal) return 0
  return Math.min((value / goal) * 100, 100)
}

// Heading for a past day, e.g. "Saturday 5 December"
const dayLabel = computed(() =>
  new Date(`${date.value}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
)
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-12">
    <!-- Date bar -->
    <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 class="page-title">{{ date === today ? 'Today' : dayLabel }}</h1>
        <p class="text-muted font-medium mt-1">{{ date === today ? dayLabel : 'Track your food' }}</p>
      </div>
      <input v-model="date" type="date" lang="en-GB" aria-label="Date" class="field w-auto! py-2!" />
    </div>

    <!-- Macro totals: 2x2 on phones, one row from tablet up -->
    <div class="panel grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5 p-5 md:p-6 mb-5">
      <div v-for="m in macros" :key="m.key">
        <p class="flex items-center gap-2 text-sm font-semibold text-muted">
          <PlateIcon :color="m.color" />{{ m.label }}
          <span v-if="m.goal && m.value > m.goal" class="text-xs font-bold uppercase tracking-wide text-danger">Over</span>
        </p>
        <p class="mt-1 text-[1.75rem] font-black leading-none">
          {{ Math.round(m.value).toLocaleString() }}<span class="text-sm font-semibold text-muted ml-1">{{ m.unit }}</span>
        </p>
        <p class="text-sm text-muted mt-1 mb-2">of {{ m.goal?.toLocaleString() ?? '—' }} {{ m.unit }}</p>
        <div class="h-2 bg-chalk-deep rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-[width] duration-500 ease-out"
            :style="{ width: progress(m.value, m.goal) + '%', background: m.color }"
          />
        </div>
      </div>
    </div>

    <!-- Search and log side by side from tablet up -->
    <div class="md:grid md:grid-cols-2 md:gap-5 md:items-start">
    <!-- Food search -->
    <section class="panel p-5 md:p-6 mb-5 md:mb-0">
      <h2 class="section-title mb-3">Add food</h2>
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search for a food, e.g. oats"
        aria-label="Search for a food"
        class="field"
      />

      <p v-if="searching" class="mt-3 text-sm text-muted text-center py-2">Searching...</p>

      <div v-else-if="searchResults.length" class="mt-3 max-h-80 overflow-y-auto divide-y divide-line pb-8 [mask-image:linear-gradient(to_bottom,#000_calc(100%-2.5rem),transparent)]">
        <div v-for="(food, i) in searchResults" :key="food.name + food.brand" class="py-1">
          <button
            type="button"
            class="w-full text-left flex items-start justify-between rounded-lg px-2 py-2.5 hover:bg-chalk transition-colors"
            :class="selectedFood === food ? 'bg-chalk' : ''"
            :aria-expanded="selectedFood === food"
            @click="selectFood(food)"
          >
            <div class="min-w-0 flex-1">
              <p class="font-semibold truncate">{{ food.name }}</p>
              <p class="text-sm text-muted">{{ food.brand || 'Generic' }}</p>
            </div>
            <div class="text-right shrink-0 ml-3">
              <span class="font-bold" v-if="food.calories !== null">{{ Math.round(food.calories) }}</span>
              <span v-else class="text-muted">—</span>
              <span class="text-xs text-muted ml-1">kcal/100g</span>
            </div>
          </button>

          <!-- Add form (expands on click) -->
          <div
            v-if="selectedFood === food"
            class="mx-2 mb-2 mt-1 p-3 bg-chalk rounded-lg flex items-center gap-3"
            @click.stop
          >
            <label :for="`grams-${i}`" class="text-sm font-semibold text-muted shrink-0">Amount</label>
            <input
              :id="`grams-${i}`"
              v-model.number="grams"
              type="number"
              min="1"
              class="field w-24! text-center py-2!"
            />
            <span class="text-sm text-muted">g</span>
            <button
              :disabled="adding || !validGrams"
              class="btn btn-primary ml-auto py-2!"
              @click="addFood(food)"
            >{{ adding ? '...' : 'Add' }}</button>
          </div>
        </div>
      </div>

      <p v-else-if="searchQuery.trim() && !searching" class="mt-3 text-sm text-muted text-center py-2">
        No results found. Try a simpler word, like "rice".
      </p>
    </section>

    <!-- Log for the chosen day -->
    <section class="panel p-5 md:p-6">
      <h2 class="section-title mb-3">
        {{ date === today ? "Today's log" : `Log for ${date}` }}
      </h2>
      <p v-if="logs.length === 0" class="text-muted text-center py-6">
        No entries yet. Search for a food to add it.
      </p>
      <ul v-else class="divide-y divide-line">
        <li
          v-for="log in logs"
          :key="log.id"
          class="flex items-center justify-between py-3"
        >
          <div class="min-w-0 flex-1">
            <p class="font-semibold truncate">{{ log.food_name }}</p>
            <p class="text-sm text-muted">
              {{ log.unit }}
              <template v-if="log.calories !== null"> · {{ Math.round(log.calories * log.quantity) }} kcal</template>
            </p>
            <p class="flex flex-wrap gap-x-3 text-sm text-muted mt-0.5">
              <template v-for="m in (['protein', 'carbs', 'fat'] as const)" :key="m">
                <span v-if="log[m] !== null" class="flex items-center gap-1">
                  <PlateIcon :color="PLATE_COLORS[m]" /><span class="font-semibold text-rubber" aria-hidden="true">{{ m[0]!.toUpperCase() }}</span>{{ Math.round(log[m]! * log.quantity) }} g<span class="sr-only"> {{ m }}</span>
                </span>
              </template>
            </p>
          </div>
          <button
            class="ml-3 w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 shrink-0 flex items-center justify-center text-muted hover:text-danger hover:bg-[#fbe9e7] rounded-full transition-colors"
            :aria-label="`Delete ${log.food_name}`"
            @click="deleteLog(log.id!)"
          ><IconX /></button>
        </li>
      </ul>
    </section>
    </div>
  </div>
</template>
