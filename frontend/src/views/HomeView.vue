<script setup lang="ts">
// Dashboard: today's progress against the user's goals, where today's calories come from
// (doughnut), and calories over the last 7 days (bar chart with a goal line).
// Data comes from three backend calls: /logs/summary, /goals and /logs/history.
import { ref, computed, onMounted } from 'vue'
import type { ChartConfiguration } from 'chart.js'
import ChartCanvas from '../components/ChartCanvas.vue'
import { api, type DailyTotals, type MacroGoals, type MacroSummary } from '../services/api'
import { localDate } from '../utils/localDate'
import { averageCalories, fillDays, goalPercent, lastNDays, macroCalories, weekdayLabel } from '../utils/dashboard'

// Same palette as the Track page so a macro has one colour everywhere (Tailwind 400 shades).
const COLORS = { calories: '#fb923c', protein: '#60a5fa', carbs: '#facc15', fat: '#f87171', goal: '#7c3aed' }

const today = localDate()
const week = lastNDays(7)

const loading = ref(true)
const error = ref<string | null>(null)
const summary = ref<MacroSummary>({ calories: 0, protein: 0, carbs: 0, fat: 0 })
const goals = ref<MacroGoals>({ calories: null, protein: null, carbs: null, fat: null })
const history = ref<DailyTotals[]>(fillDays(week, []))

async function load() {
  loading.value = true
  error.value = null
  try {
    const [s, g, h] = await Promise.all([
      api.logs.summary(today),
      api.goals.get(),
      api.logs.history(week[0]!, week[week.length - 1]!),
    ])
    summary.value = s
    goals.value = g
    history.value = fillDays(week, h.days)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not load your dashboard'
  } finally {
    loading.value = false
  }
}

onMounted(load)

// Progress rows for today; percent is null when the user has not set that goal yet.
const progress = computed(() =>
  (['calories', 'protein', 'carbs', 'fat'] as const).map((key) => ({
    key,
    label: key[0]!.toUpperCase() + key.slice(1),
    unit: key === 'calories' ? 'kcal' : 'g',
    value: Math.round(summary.value[key]),
    goal: goals.value[key],
    percent: goalPercent(summary.value[key], goals.value[key]),
    color: COLORS[key],
  })),
)

const split = computed(() => macroCalories(summary.value))
const hasMacrosToday = computed(() => split.value.protein + split.value.carbs + split.value.fat > 0)
const weekAverage = computed(() => averageCalories(history.value))
const daysLogged = computed(() => history.value.filter((d) => d.calories > 0).length)

// Doughnut: kcal from each macro today. Tooltip shows kcal and share of the total.
const doughnutConfig = computed<ChartConfiguration<'doughnut'>>(() => ({
  type: 'doughnut',
  data: {
    labels: ['Protein', 'Carbs', 'Fat'],
    datasets: [
      {
        data: [split.value.protein, split.value.carbs, split.value.fat],
        backgroundColor: [COLORS.protein, COLORS.carbs, COLORS.fat],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0)
            const pct = total ? Math.round((Number(ctx.raw) / total) * 100) : 0
            return ` ${ctx.label}: ${ctx.raw} kcal (${pct}%)`
          },
        },
      },
    },
  },
}))

// Bar chart: calories per day for the last 7 days, plus a dashed line for the calorie goal
// when one is set. Today's bar is drawn darker so it stands out.
const barConfig = computed<ChartConfiguration<'bar' | 'line'>>(() => {
  const calorieGoal = goals.value.calories
  return {
    type: 'bar',
    data: {
      labels: history.value.map((d) => (d.date === today ? 'Today' : weekdayLabel(d.date))),
      datasets: [
        {
          type: 'bar',
          label: 'Calories',
          data: history.value.map((d) => Math.round(d.calories)),
          backgroundColor: history.value.map((d) => (d.date === today ? '#f97316' : COLORS.calories)),
          borderRadius: 6,
          maxBarThickness: 36,
        },
        ...(calorieGoal
          ? [
              {
                type: 'line' as const,
                label: 'Goal',
                data: history.value.map(() => calorieGoal),
                borderColor: COLORS.goal,
                borderDash: [6, 4],
                borderWidth: 2,
                pointRadius: 0,
              },
            ]
          : []),
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, grid: { color: '#f3f4f6' }, ticks: { precision: 0 } },
        x: { grid: { display: false } },
      },
      plugins: {
        legend: { display: !!calorieGoal, position: 'bottom', labels: { boxWidth: 12 } },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw} kcal` } },
      },
    },
  }
})

const tiles = [
  { to: '/track', label: 'Track Your Food', description: 'Log meals and see today\'s macros', color: 'border-emerald-100 hover:border-emerald-300' },
  { to: '/meal-plans', label: 'Meal Plans', description: 'Build reusable day templates', color: 'border-purple-100 hover:border-purple-300' },
  { to: '/goals', label: 'Goals', description: 'Set daily calorie and macro targets', color: 'border-orange-100 hover:border-orange-300' },
]
</script>

<template>
  <!-- One column on phones; on tablets and up the charts sit side by side. -->
  <div class="max-w-lg md:max-w-4xl mx-auto p-4 pb-8">
    <h2 class="text-lg font-semibold text-gray-700 mb-5 mt-1">Dashboard</h2>

    <div v-if="error" class="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm flex items-center justify-between">
      <span>{{ error }}</span>
      <button class="font-medium underline" @click="load">Retry</button>
    </div>

    <!-- Quick links -->
    <div class="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
      <RouterLink
        v-for="tile in tiles"
        :key="tile.to"
        :to="tile.to"
        class="bg-white rounded-2xl border-2 p-4 flex flex-col items-center justify-center text-center gap-1 transition-colors shadow-sm last:col-span-2 md:last:col-span-1"
        :class="tile.color"
      >
        <span class="font-semibold text-gray-700">{{ tile.label }}</span>
        <span class="text-xs text-gray-400">{{ tile.description }}</span>
      </RouterLink>
    </div>

    <!-- Today's progress against goals -->
    <section class="bg-white rounded-xl border border-gray-100 p-4 mb-4">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-semibold text-gray-600">Today</h3>
        <RouterLink v-if="progress.some((p) => p.goal === null)" to="/goals" class="text-xs text-purple-700 hover:underline">
          Set your goals
        </RouterLink>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div v-for="p in progress" :key="p.key">
          <p class="text-xs text-gray-400 font-medium uppercase tracking-wide">{{ p.label }}</p>
          <p class="text-lg font-bold text-gray-700">
            {{ p.value }}<span class="text-xs font-normal text-gray-400 ml-1">/ {{ p.goal ?? '—' }} {{ p.unit }}</span>
          </p>
          <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden mt-1">
            <div
              class="h-full rounded-full transition-all duration-500"
              :style="{ width: `${p.percent ?? 0}%`, backgroundColor: p.color }"
            />
          </div>
        </div>
      </div>
    </section>

    <div class="grid md:grid-cols-5 gap-4">
      <!-- Calorie split for today -->
      <section class="md:col-span-2 bg-white rounded-xl border border-gray-100 p-4">
        <h3 class="text-sm font-semibold text-gray-600 mb-3">Where today's calories come from</h3>
        <div class="h-56">
          <ChartCanvas v-if="hasMacrosToday" :config="doughnutConfig" />
          <div v-else class="h-full flex flex-col items-center justify-center text-center gap-2">
            <p class="text-sm text-gray-400">{{ loading ? 'Loading…' : 'Nothing logged today yet.' }}</p>
            <RouterLink v-if="!loading" to="/track" class="text-sm font-medium text-emerald-600 hover:underline">
              Log your first meal
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- Last 7 days -->
      <section class="md:col-span-3 bg-white rounded-xl border border-gray-100 p-4">
        <div class="flex items-baseline justify-between mb-3">
          <h3 class="text-sm font-semibold text-gray-600">Last 7 days</h3>
          <p class="text-xs text-gray-400">
            Avg <span class="font-semibold text-gray-600">{{ weekAverage }}</span> kcal · {{ daysLogged }}/7 days logged
          </p>
        </div>
        <div class="h-56">
          <ChartCanvas :config="barConfig" />
        </div>
      </section>
    </div>
  </div>
</template>
