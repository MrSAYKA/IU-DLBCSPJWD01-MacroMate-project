<script setup lang="ts">
// Dashboard: today's progress against the user's goals, where today's calories come from
// (doughnut), and calories over the last 7 days (bar chart with a goal line).
// Data comes from three backend calls: /logs/summary, /goals and /logs/history.
import { ref, computed, onMounted } from 'vue'
import type { ChartConfiguration } from 'chart.js'
import ChartCanvas from '../components/ChartCanvas.vue'
import BarbellLoad from '../components/BarbellLoad.vue'
import PlateIcon from '../components/PlateIcon.vue'
import { PLATE_COLORS } from '../utils/plates'
import { api, type DailyTotals, type MacroGoals, type MacroSummary } from '../services/api'
import { localDate } from '../utils/localDate'
import { averageCalories, fillDays, goalPercent, lastNDays, macroCalories, weekdayLabel } from '../utils/dashboard'

// Plate colours, the same on every page, plus chart greys
const COLORS = { ...PLATE_COLORS, goal: '#1a1a1a', bar: '#8c877f', grid: '#ece9e4' }

const today = localDate()
const todayLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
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
    over: goals.value[key] !== null && summary.value[key] > goals.value[key]!,
    // uncapped, for the text ("111% of 70 g"); percent above is capped for drawing
    shownPercent: goals.value[key] ? Math.round((summary.value[key] / goals.value[key]!) * 100) : null,
    color: COLORS[key],
  })),
)

// Plates for the barbell drawing, plus a text version of the same numbers for screen readers
const plates = computed(() => progress.value.map((p) => ({ key: p.key, label: p.label, color: p.color, percent: p.goal === null ? null : p.percent, over: p.over })))
// One-line summary under the barbell
const loadCaption = computed(() => {
  const cal = progress.value[0]!
  return cal.goal === null ? 'Set a calorie goal to see how loaded your day is' : `${cal.shownPercent}% of your calorie goal loaded`
})

// Text versions of the two charts for screen readers
const doughnutLabel = computed(() =>
  `Calories from each macro today: protein ${split.value.protein} kcal, carbs ${split.value.carbs} kcal, fat ${split.value.fat} kcal`,
)
const barLabel = computed(() =>
  'Calories per day, last 7 days: ' +
  history.value.map((d) => `${d.date === today ? 'today' : weekdayLabel(d.date)} ${Math.round(d.calories)} kcal`).join(', ') +
  (goals.value.calories ? `. Goal ${goals.value.calories} kcal.` : ''),
)

const barbellLabel = computed(() =>
  progress.value.map((p) => (p.goal === null ? `${p.label}: ${p.value} ${p.unit}, no goal set` : `${p.label}: ${p.shownPercent}% of goal`)).join('; '),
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
        borderWidth: 3,
        borderColor: '#ffffff',
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: { display: false },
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
          backgroundColor: history.value.map((d) => (d.date === today ? COLORS.calories : COLORS.bar)),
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
        y: { beginAtZero: true, border: { display: false }, grid: { color: COLORS.grid }, ticks: { precision: 0, color: '#5f5b55', font: { family: 'Archivo' } } },
        x: { grid: { display: false }, ticks: { color: '#5f5b55', font: { family: 'Archivo', weight: 600 } } },
      },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw} kcal` } },
      },
    },
  }
})

</script>

<template>
  <div class="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-12">
    <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 class="page-title">Today</h1>
        <p class="text-muted font-medium mt-1">{{ todayLabel }}</p>
      </div>
      <div class="flex gap-2">
        <RouterLink to="/meal-plans" class="btn btn-secondary">Log a meal plan</RouterLink>
        <RouterLink to="/track" class="btn btn-primary">Log food</RouterLink>
      </div>
    </div>

    <div v-if="error" role="alert" class="mb-4 p-3 rounded-xl bg-[#fbe9e7] text-danger text-sm flex items-center justify-between">
      <span>{{ error }}</span>
      <button class="font-semibold underline underline-offset-2" @click="load">Retry</button>
    </div>

    <!-- Today's barbell: one plate per macro, height = share of the goal -->
    <section class="panel p-5 md:p-8 mb-5" aria-labelledby="load-title">
      <div class="flex items-center justify-between gap-4">
        <h2 id="load-title" class="section-title">Today's load</h2>
        <RouterLink v-if="progress.some((p) => p.goal === null)" to="/goals" class="text-sm font-semibold underline underline-offset-2 hover:text-plate-blue">
          Set your goals
        </RouterLink>
      </div>

      <div class="max-w-3xl mx-auto mt-4 md:mt-6">
        <BarbellLoad :plates="plates" :label="barbellLabel" />
      </div>
      <p class="text-center font-semibold text-muted mt-2 mb-5 md:mb-6">{{ loadCaption }}</p>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5 pt-5 border-t border-line">
        <div v-for="p in progress" :key="p.key">
          <p class="flex items-center gap-2 text-sm font-semibold text-muted">
            <PlateIcon :color="p.color" />{{ p.label }}
            <span v-if="p.over" class="text-xs font-bold uppercase tracking-wide text-danger">Over</span>
          </p>
          <p class="mt-1 text-[1.75rem] md:text-[2rem] font-black leading-none">
            {{ p.value.toLocaleString() }}<span class="text-sm font-semibold text-muted ml-1">{{ p.unit }}</span>
          </p>
          <p class="text-sm text-muted mt-1">
            <template v-if="p.goal !== null">{{ p.shownPercent }}% of {{ p.goal.toLocaleString() }} {{ p.unit }}</template>
            <template v-else>No goal set</template>
          </p>
        </div>
      </div>
    </section>

    <div class="grid md:grid-cols-5 gap-5">
      <!-- Calorie split for today -->
      <section class="md:col-span-2 panel p-5 md:p-6">
        <h2 class="section-title mb-4">Where today's calories come from</h2>
        <div class="h-52">
          <ChartCanvas v-if="hasMacrosToday" :config="doughnutConfig" :label="doughnutLabel" />
          <div v-else class="h-full flex flex-col items-center justify-center text-center gap-3">
            <p class="text-muted">{{ loading ? 'Loading…' : 'Nothing logged today yet.' }}</p>
            <RouterLink v-if="!loading" to="/track" class="btn btn-secondary">Log your first meal</RouterLink>
          </div>
        </div>
        <ul v-if="hasMacrosToday" class="flex flex-wrap justify-center gap-x-5 gap-y-1 mt-4 text-sm font-semibold text-muted">
          <li v-for="m in (['protein', 'carbs', 'fat'] as const)" :key="m" class="flex items-center gap-1.5">
            <PlateIcon :color="COLORS[m]" />{{ m[0]!.toUpperCase() + m.slice(1) }} {{ split[m] }} kcal
          </li>
        </ul>
      </section>

      <!-- Last 7 days -->
      <section class="md:col-span-3 panel p-5 md:p-6">
        <div class="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 class="section-title">Last 7 days</h2>
          <p class="text-sm text-muted">
            Avg <span class="font-bold text-rubber">{{ weekAverage.toLocaleString() }}</span> kcal · {{ daysLogged }}/7 days logged
          </p>
        </div>
        <div class="h-52">
          <ChartCanvas :config="barConfig" :label="barLabel" />
        </div>
        <ul class="flex flex-wrap justify-center gap-x-5 gap-y-1 mt-4 text-sm font-semibold text-muted">
          <li class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm bg-steel-dark" aria-hidden="true" />Past days</li>
          <li class="flex items-center gap-1.5"><PlateIcon :color="COLORS.calories" />Today</li>
          <li v-if="goals.calories" class="flex items-center gap-1.5"><span class="w-4 border-t-2 border-dashed border-rubber" aria-hidden="true" />Goal</li>
        </ul>
      </section>
    </div>
  </div>
</template>
