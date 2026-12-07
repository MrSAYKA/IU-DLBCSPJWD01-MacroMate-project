<script setup lang="ts">
// Password field with a show/hide button
import { ref } from 'vue'

defineProps<{ id: string; autocomplete: string; invalid?: boolean; describedby?: string }>()
const model = defineModel<string>({ required: true })
const visible = ref(false)
</script>

<template>
  <div class="relative">
    <input
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      :autocomplete="autocomplete"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedby"
      required
      class="field h-12 pr-20!"
    />
    <button
      type="button"
      class="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg text-sm font-semibold text-muted hover:text-rubber"
      :aria-pressed="visible"
      @click="visible = !visible"
    >{{ visible ? 'Hide' : 'Show' }}</button>
  </div>
</template>
