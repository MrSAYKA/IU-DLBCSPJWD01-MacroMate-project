<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { api, type FoodItem, type MealPlan, type MealPlanItem, type MealType } from '../services/api'
import { mealPlanPresets } from '../data/mealPlanPresets'
import { localDate } from '../utils/localDate'
import PlateIcon from '../components/PlateIcon.vue'
import { PLATE_COLORS } from '../utils/plates'
import { cleanResults } from '../utils/foods'
import IconX from '../components/IconX.vue'

// Saved plans
const plans = ref<MealPlan[]>([])
const expandedPlanId = ref<number | null>(null)
const loggingPlanId = ref<number | null>(null)

// Plan currently being created
const creating = ref(false)
const planName = ref('')
const items = ref<MealPlanItem[]>([])
const saving = ref(false)

const mealTypes: { key: MealType; label: string }[] = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
]

// Food search for the meal section that is open
const activeMealType = ref<MealType | null>(null)
const searchQuery = ref('')
const searchResults = ref<FoodItem[]>([])
const selectedFood = ref<FoodItem | null>(null)
const grams = ref(100)
const validGrams = computed(() => typeof grams.value === 'number' && grams.value > 0)
const searching = ref(false)
let searchTimer: ReturnType<typeof setTimeout> | null = null

async function loadPlans() {
  const { plans: p } = await api.mealPlans.getAll()
  plans.value = p
}
onMounted(loadPlans)

function startCreating() {
  creating.value = true
  planName.value = ''
  items.value = []
  closeSearch()
}

// Copy the preset so editing it doesn't change the preset itself
function startFromPreset(preset: (typeof mealPlanPresets)[number]) {
  creating.value = true
  planName.value = preset.name
  items.value = preset.items.map((item) => ({ ...item }))
  closeSearch()
}

function cancelCreating() {
  creating.value = false
  closeSearch()
}

function closeSearch() {
  activeMealType.value = null
  searchQuery.value = ''
  searchResults.value = []
  selectedFood.value = null
}

function toggleSearch(type: MealType) {
  activeMealType.value = activeMealType.value === type ? null : type
  searchQuery.value = ''
  searchResults.value = []
  selectedFood.value = null
}

function itemsFor(type: MealType) {
  return items.value.filter((i) => i.meal_type === type)
}

// Search 400 ms after the user stops typing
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

// Adds the food to the open meal, scaled from per-100 g to the chosen amount
function addItem(food: FoodItem) {
  if (!activeMealType.value || !validGrams.value) return
  const g = grams.value
  items.value.push({
    meal_type: activeMealType.value,
    food_name: food.name,
    calories: food.calories !== null ? +((food.calories / 100) * g).toFixed(1) : null,
    protein: food.protein !== null ? +((food.protein / 100) * g).toFixed(1) : null,
    carbs: food.carbs !== null ? +((food.carbs / 100) * g).toFixed(1) : null,
    fat: food.fat !== null ? +((food.fat / 100) * g).toFixed(1) : null,
    quantity: 1,
    unit: `${g}g`,
  })
  searchQuery.value = ''
  searchResults.value = []
  selectedFood.value = null
}

function removeItem(idx: number) {
  items.value.splice(idx, 1)
}

async function savePlan() {
  if (!planName.value.trim() || items.value.length === 0) return
  saving.value = true
  try {
    await api.mealPlans.create(planName.value.trim(), items.value)
    creating.value = false
    closeSearch()
    await loadPlans()
  } finally {
    saving.value = false
  }
}

async function deletePlan(id: number) {
  await api.mealPlans.delete(id)
  await loadPlans()
}

// Logs every item of the plan to today (local date)
async function logToday(id: number) {
  loggingPlanId.value = id
  try {
    await api.mealPlans.logToDate(id, localDate())
  } finally {
    loggingPlanId.value = null
  }
}

// Grams of one macro across a plan
function planMacro(plan: MealPlan, key: 'protein' | 'carbs' | 'fat') {
  return Math.round(plan.items.reduce((sum, i) => sum + (i[key] ?? 0), 0))
}

function planCalories(plan: MealPlan) {
  return Math.round(plan.items.reduce((sum, i) => sum + (i.calories ?? 0), 0))
}

function toggleExpand(id: number) {
  expandedPlanId.value = expandedPlanId.value === id ? null : id
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-12">
    <div class="flex flex-wrap items-end justify-between gap-4 mb-4">
      <div>
        <h1 class="page-title">Meal plans</h1>
        <p class="text-muted font-medium mt-1">Save a day of eating and log it again in one click.</p>
      </div>
      <button
        v-if="!creating"
        class="btn btn-primary"
        @click="startCreating"
      >New blank plan</button>
    </div>

    <div v-if="!creating" class="flex flex-wrap gap-2 mb-6">
      <span class="text-sm font-semibold text-muted self-center mr-1">Start from a preset:</span>
      <button
        v-for="preset in mealPlanPresets"
        :key="preset.name"
        class="btn btn-secondary py-2! text-sm!"
        @click="startFromPreset(preset)"
      >{{ preset.name }}</button>
    </div>

    <!-- Create form -->
    <section v-if="creating" class="panel p-5 md:p-6 mb-6">
      <input
        v-model="planName"
        type="text"
        placeholder="Plan name (e.g. High Protein Day)"
        aria-label="Plan name"
        class="field md:max-w-md mb-5 text-lg! font-bold"
      />

      <!-- Meal sections: stacked on phones, two columns from tablet up -->
      <div class="md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-2 md:items-start">
      <div v-for="mt in mealTypes" :key="mt.key" class="mb-4">
        <div class="flex items-center justify-between mb-2">
          <h2 class="section-title">{{ mt.label }}</h2>
          <button
            class="text-sm font-semibold underline underline-offset-2 hover:text-plate-blue"
            @click="toggleSearch(mt.key)"
          >{{ activeMealType === mt.key ? 'Close' : '+ Add food' }}</button>
        </div>

        <div v-if="itemsFor(mt.key).length" class="divide-y divide-line mb-2">
          <div
            v-for="(item, idx) in items"
            v-show="item.meal_type === mt.key"
            :key="idx"
            class="flex items-center justify-between py-1.5"
          >
            <div class="min-w-0 flex-1">
              <p class="font-semibold truncate">{{ item.food_name }}</p>
              <p class="text-sm text-muted">
                {{ item.unit }}
                <template v-if="item.calories !== null"> · {{ Math.round(item.calories) }} kcal</template>
              </p>
            </div>
            <button
              class="ml-3 w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 shrink-0 flex items-center justify-center text-muted hover:text-danger hover:bg-[#fbe9e7] rounded-full transition-colors"
              :aria-label="`Remove ${item.food_name}`"
              @click="removeItem(idx)"
            ><IconX /></button>
          </div>
        </div>

        <div v-if="activeMealType === mt.key" class="bg-chalk rounded-xl p-3">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search for a food..."
            :aria-label="`Search for a food to add to ${mt.label}`"
            class="field"
          />

          <div v-if="searching" class="mt-2 text-sm text-muted text-center py-2">Searching...</div>

          <div v-else-if="searchResults.length" class="mt-2 max-h-56 overflow-y-auto divide-y divide-line pb-8 [mask-image:linear-gradient(to_bottom,#000_calc(100%-2.5rem),transparent)]">
            <div v-for="(food, i) in searchResults" :key="food.name + food.brand" class="py-1">
              <button
                type="button"
                class="w-full text-left flex items-start justify-between rounded-lg px-2 py-2 hover:bg-white transition-colors"
                :aria-expanded="selectedFood === food"
                @click="selectFood(food)"
              >
                <div class="min-w-0 flex-1">
                  <p class="font-semibold truncate">{{ food.name }}</p>
                  <p class="text-sm text-muted">{{ food.brand || 'Generic' }}</p>
                </div>
                <div class="text-right shrink-0 ml-3">
                  <span class="font-bold" v-if="food.calories !== null">
                    {{ Math.round(food.calories) }}
                  </span>
                  <span v-else class="text-muted">—</span>
                  <span class="text-xs text-muted ml-1">kcal/100g</span>
                </div>
              </button>

              <div
                v-if="selectedFood === food"
                class="mx-2 mb-2 mt-1 p-3 bg-white rounded-lg flex items-center gap-3"
                @click.stop
              >
                <label :for="`plan-grams-${i}`" class="text-sm font-semibold text-muted shrink-0">Amount</label>
                <input
                  :id="`plan-grams-${i}`"
                  v-model.number="grams"
                  type="number"
                  min="1"
                  class="field w-24! text-center py-2!"
                />
                <span class="text-sm text-muted">g</span>
                <button
                  class="btn btn-primary ml-auto py-2!"
                  :disabled="!validGrams"
                  @click="addItem(food)"
                >Add</button>
              </div>
            </div>
          </div>

          <div v-else-if="searchQuery.trim() && !searching" class="mt-2 text-sm text-muted text-center py-2">
            No results found. Try a simpler word, like "rice".
          </div>
        </div>
      </div>
      </div>

      <div class="flex items-center gap-2 mt-3 md:justify-end">
        <button
          class="btn btn-primary flex-1 md:flex-none md:px-10"
          :disabled="saving || !planName.trim() || items.length === 0"
          @click="savePlan"
        >{{ saving ? 'Saving...' : 'Save plan' }}</button>
        <button
          class="btn text-muted hover:text-rubber"
          @click="cancelCreating"
        >Cancel</button>
      </div>
    </section>

    <!-- Plan list -->
    <div v-if="plans.length === 0 && !creating" class="panel text-muted text-center py-12">
      No meal plans yet. Start from a preset above or a blank plan.
    </div>

    <!-- Saved plans: one column on phones, two from tablet up -->
    <div class="grid gap-4 md:grid-cols-2 md:items-start">
      <div v-for="plan in plans" :key="plan.id" class="panel p-5">
        <div class="flex items-center justify-between">
          <button
            type="button"
            class="min-w-0 flex-1 text-left rounded-lg -m-1 p-1 "
            :aria-expanded="expandedPlanId === plan.id"
            @click="toggleExpand(plan.id)"
          >
            <span class="block text-lg font-extrabold">{{ plan.name }}</span>
            <span class="block text-sm text-muted">{{ plan.items.length }} items · {{ planCalories(plan) }} kcal</span>
            <span class="flex flex-wrap gap-x-3 text-sm text-muted mt-1">
              <span v-for="m in (['protein', 'carbs', 'fat'] as const)" :key="m" class="flex items-center gap-1">
                <PlateIcon :color="PLATE_COLORS[m]" /><span class="font-semibold text-rubber" aria-hidden="true">{{ m[0]!.toUpperCase() }}</span>{{ planMacro(plan, m) }} g<span class="sr-only"> {{ m }}</span>
              </span>
            </span>
          </button>
          <div class="flex items-center gap-2 shrink-0">
            <button
              class="btn btn-primary py-2! text-sm! pointer-coarse:py-3!"
              :disabled="loggingPlanId === plan.id"
              @click="logToday(plan.id)"
            >{{ loggingPlanId === plan.id ? 'Logging...' : 'Log to today' }}</button>
            <button
              class="w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 flex items-center justify-center text-muted hover:text-danger hover:bg-[#fbe9e7] rounded-full transition-colors"
              :aria-label="`Delete plan ${plan.name}`"
              @click="deletePlan(plan.id)"
            ><IconX /></button>
          </div>
        </div>

        <div v-if="expandedPlanId === plan.id" class="mt-4 pt-3 border-t border-line">
          <div v-for="mt in mealTypes" :key="mt.key">
            <template v-if="plan.items.some((i) => i.meal_type === mt.key)">
              <p class="section-title mt-3 mb-1">{{ mt.label }}</p>
              <div
                v-for="item in plan.items.filter((i) => i.meal_type === mt.key)"
                :key="item.id"
                class="flex items-center justify-between py-1"
              >
                <p class="truncate">{{ item.food_name }}</p>
                <p class="text-sm text-muted shrink-0 ml-3">
                  {{ item.unit }}
                  <template v-if="item.calories !== null"> · {{ Math.round(item.calories) }} kcal</template>
                </p>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
