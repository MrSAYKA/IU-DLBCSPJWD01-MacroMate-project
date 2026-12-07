<script setup lang="ts">
// Thin Vue wrapper around Chart.js: creates the chart on mount, updates it in place when the
// data changes (so it animates instead of flashing), and destroys it on unmount to free the canvas.
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { Chart, registerables, type ChartConfiguration } from 'chart.js'

// Register every chart type and scale once; tree-shaking is not worth the bookkeeping here.
Chart.register(...registerables)

const props = defineProps<{ config: ChartConfiguration; label: string }>()

const canvas = ref<HTMLCanvasElement | null>(null)
let chart: Chart | null = null

onMounted(() => {
  if (canvas.value) chart = new Chart(canvas.value, props.config)
})

watch(
  () => props.config,
  (config) => {
    if (!chart) return
    chart.data = config.data
    if (config.options) chart.options = config.options
    chart.update()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  chart?.destroy()
  chart = null
})
</script>

<template>
  <!-- Chart.js sizes itself to this box (responsive + maintainAspectRatio: false). -->
  <div class="relative w-full h-full">
    <canvas ref="canvas" role="img" :aria-label="label" />
  </div>
</template>
