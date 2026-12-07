<script setup lang="ts">
// Barbell drawing: one plate per macro on each side. A plate's height shows how much of
// that goal is reached; a plate past its goal gets diagonal stripes, so "over" doesn't rely
// on colour alone. A macro with nothing logged or no goal is drawn as a dashed outline.
import { computed } from 'vue'

export interface BarbellPlate {
  key: string
  label: string
  color: string
  percent: number | null // share of the goal reached; null when no goal is set
  over?: boolean
}

const props = withDefaults(defineProps<{ plates: BarbellPlate[]; label?: string; decorative?: boolean }>(), {
  label: '',
  decorative: false,
})

const W = 800
const H = 220
const MID = H / 2
const MAX_H = 196
const PLATE_W = 34
const GAP = 6
const INNER = 150 // distance from the centre to each inner collar

const shaped = computed(() =>
  props.plates.map((p, i) => {
    const pct = p.percent === null ? 0 : Math.max(0, Math.min(100, p.percent))
    const empty = pct === 0
    // height is proportional to the goal reached; an empty plate keeps a full-size dashed outline
    return { ...p, i, empty, scale: empty ? 1 : pct / 100, x: W / 2 + INNER + 14 + i * (PLATE_W + GAP) }
  }),
)
</script>

<template>
  <svg
    :viewBox="`0 0 ${W} ${H}`"
    class="w-full h-auto block"
    :role="decorative ? undefined : 'img'"
    :aria-label="decorative ? undefined : label"
    :aria-hidden="decorative ? 'true' : undefined"
  >
    <defs>
      <pattern id="over-stripes" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="4" height="8" fill="rgb(255 255 255 / 0.45)" />
      </pattern>
      <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#d9d6cf" />
        <stop offset="0.5" stop-color="#a9a59d" />
        <stop offset="1" stop-color="#8a867f" />
      </linearGradient>
    </defs>

    <!-- bar and sleeves -->
    <rect x="16" :y="MID - 6" :width="W - 32" height="12" rx="3" fill="url(#steel)" />
    <rect :x="W / 2 - INNER - 12" :y="MID - 15" width="12" height="30" rx="2" fill="#77736c" />
    <rect :x="W / 2 + INNER" :y="MID - 15" width="12" height="30" rx="2" fill="#77736c" />

    <!-- plates, mirrored on both sides of the bar -->
    <g v-for="side in [1, -1]" :key="side" :transform="side === -1 ? `translate(${W} 0) scale(-1 1)` : undefined">
      <g v-for="p in shaped" :key="p.key" class="plate" :style="{ '--i': p.i }">
        <g :transform="`translate(${p.x} 0)`">
          <rect
            :x="0"
            :y="MID - MAX_H / 2"
            :width="PLATE_W"
            :height="MAX_H"
            rx="6"
            class="plate-body"
            :style="{ transform: `scaleY(${p.scale})` }"
            :fill="p.empty ? 'none' : p.color"
            :stroke="p.empty ? '#8c877f' : 'none'"
            :stroke-dasharray="p.empty ? '5 4' : undefined"
            stroke-width="2"
          />
          <rect
            v-if="p.over"
            :x="0"
            :y="MID - MAX_H / 2"
            :width="PLATE_W"
            :height="MAX_H"
            rx="6"
            fill="url(#over-stripes)"
            class="plate-body"
          />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.plate-body {
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 600ms cubic-bezier(0.16, 1, 0.3, 1);
}
/* Plates slide onto the bar once, on first paint */
.plate {
  animation: load-plate 700ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--i) * 70ms);
}
@keyframes load-plate {
  from { transform: translateX(60px); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .plate { animation: none; }
  .plate-body { transition: none; }
}
</style>
