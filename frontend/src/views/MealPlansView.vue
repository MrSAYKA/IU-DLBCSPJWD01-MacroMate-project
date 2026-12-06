<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { api, type FoodItem, type MealPlan, type MealPlanItem, type MealType } from '../services/api'
import { mealPlanPresets } from '../data/mealPlanPresets'
import { localDate } from '../utils/localDate'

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
      searchResults.value = foods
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

function planCalories(plan: MealPlan) {
  return Math.round(plan.items.reduce((sum, i) => sum + (i.calories ?? 0), 0))
}

function toggleExpand(id: number) {
  expandedPlanId.value = expandedPlanId.value === id ? null : id
}
</script>

<template>
  <div class="max-w-lg mx-auto p-4 pb-8">
    <div class="flex items-center justify-between mb-3 mt-1">
      <h2 class="text-lg font-semibold text-gray-700">Meal Plans</h2>
      <button
        v-if="!creating"
        class="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium rounded-lg transition-colors"
        @click="startCreating"
      >+ Blank Plan</button>
    </div>

    <div v-if="!creating" class="flex flex-wrap gap-2 mb-5">
      <span class="text-xs text-gray-400 self-center mr-1">Start from a preset:</span>
      <button
        v-for="preset in mealPlanPresets"
        :key="preset.name"
        class="px-3 py-1.5 bg-white border border-gray-200 hover:border-emerald-300 hover:text-emerald-600 text-xs font-medium text-gray-600 rounded-lg transition-colors"
        @click="startFromPreset(preset)"
      >{{ preset.name }}</button>
    </div>

    <!-- Create form -->
    <div v-if="creating" class="bg-white rounded-xl border border-gray-100 p-4 mb-5">
      <input
        v-model="planName"
        type="text"
        placeholder="Plan name (e.g. High Protein Day)"
        class="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-400"
      />

      <div v-for="mt in mealTypes" :key="mt.key" class="mb-4 last:mb-0">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-semibold text-gray-600">{{ mt.label }}</h3>
          <button
            class="text-xs font-medium text-emerald-600 hover:text-emerald-700"
            @click="toggleSearch(mt.key)"
          >{{ activeMealType === mt.key ? 'Close' : '+ Add food' }}</button>
        </div>

        <div v-if="itemsFor(mt.key).length" class="divide-y divide-gray-50 mb-2">
          <div
            v-for="(item, idx) in items"
            v-show="item.meal_type === mt.key"
            :key="idx"
            class="flex items-center justify-between py-1.5"
          >
            <div class="min-w-0 flex-1">
              <p class="text-sm text-gray-700 truncate">{{ item.food_name }}</p>
              <p class="text-xs text-gray-400">
                {{ item.unit }}
                <template v-if="item.calories !== null"> · {{ Math.round(item.calories) }} kcal</template>
              </p>
            </div>
            <button
              class="ml-3 w-6 h-6 flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-full transition-colors text-base leading-none"
              @click="removeItem(idx)"
            >×</button>
          </div>
        </div>

        <div v-if="activeMealType === mt.key" class="bg-gray-50 rounded-lg p-3">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search for a food..."
            class="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />

          <div v-if="searching" class="mt-2 text-xs text-gray-400 text-center py-2">Searching...</div>

          <div v-else-if="searchResults.length" class="mt-2 max-h-56 overflow-y-auto divide-y divide-gray-100">
            <div v-for="food in searchResults" :key="food.name + food.brand" class="py-1">
              <div
                class="flex items-start justify-between rounded-lg px-2 py-2 cursor-pointer hover:bg-white transition-colors"
                @click="selectFood(food)"
              >
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-gray-700 truncate">{{ food.name }}</p>
                  <p class="text-xs text-gray-400">{{ food.brand || 'Generic' }}</p>
                </div>
                <div class="text-right shrink-0 ml-3">
                  <span class="text-sm font-medium text-gray-600" v-if="food.calories !== null">
                    {{ Math.round(food.calories) }}
                  </span>
                  <span v-else class="text-sm text-gray-300">—</span>
                  <span class="text-xs text-gray-300 ml-0.5">kcal/100g</span>
                </div>
              </div>

              <div
                v-if="selectedFood === food"
                class="mx-2 mb-2 p-3 bg-emerald-50 rounded-lg flex items-center gap-3"
                @click.stop
              >
                <label class="text-xs text-gray-500 shrink-0">Amount</label>
                <input
                  v-model.number="grams"
                  type="number"
                  min="1"
                  class="w-20 px-2 py-1.5 border border-gray-200 rounded-lg text-sm text-center bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
                <span class="text-xs text-gray-400">g</span>
                <button
                  class="ml-auto px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                  :disabled="!validGrams"
                  @click="addItem(food)"
                >Add</button>
              </div>
            </div>
          </div>

          <div v-else-if="searchQuery.trim() && !searching" class="mt-2 text-xs text-gray-400 text-center py-2">
            No results found
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2 mt-5">
        <button
          class="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-lg text-sm transition-colors disabled:opacity-50"
          :disabled="saving || !planName.trim() || items.length === 0"
          @click="savePlan"
        >{{ saving ? 'Saving...' : 'Save Plan' }}</button>
        <button
          class="px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors"
          @click="cancelCreating"
        >Cancel</button>
      </div>
    </div>

    <!-- Plan list -->
    <div v-if="plans.length === 0 && !creating" class="text-sm text-gray-400 text-center py-10">
      No meal plans yet — create one to get started
    </div>

    <div class="space-y-3">
      <div v-for="plan in plans" :key="plan.id" class="bg-white rounded-xl border border-gray-100 p-4">
        <div class="flex items-center justify-between">
          <div class="min-w-0 flex-1 cursor-pointer" @click="toggleExpand(plan.id)">
            <p class="text-sm font-semibold text-gray-700">{{ plan.name }}</p>
            <p class="text-xs text-gray-400">{{ plan.items.length }} items · {{ planCalories(plan) }} kcal</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
              :disabled="loggingPlanId === plan.id"
              @click="logToday(plan.id)"
            >{{ loggingPlanId === plan.id ? 'Logging...' : 'Log to Today' }}</button>
            <button
              class="w-7 h-7 flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-full transition-colors text-lg leading-none"
              @click="deletePlan(plan.id)"
            >×</button>
          </div>
        </div>

        <div v-if="expandedPlanId === plan.id" class="mt-3 pt-3 border-t border-gray-50">
          <div v-for="mt in mealTypes" :key="mt.key">
            <template v-if="plan.items.some((i) => i.meal_type === mt.key)">
              <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mt-2 mb-1">{{ mt.label }}</p>
              <div
                v-for="item in plan.items.filter((i) => i.meal_type === mt.key)"
                :key="item.id"
                class="flex items-center justify-between py-1"
              >
                <p class="text-sm text-gray-600 truncate">{{ item.food_name }}</p>
                <p class="text-xs text-gray-400 shrink-0 ml-3">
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
