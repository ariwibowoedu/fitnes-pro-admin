<script setup>
import { useTimeLeft } from '@/utils/useTimeLeft'
import { computed } from 'vue'

const props = defineProps({
  startDate: String,
  membership: [String, Number],
})

const { timeLeft, daysLeft, expired } = useTimeLeft(props.startDate, Number(props.membership))

const color = computed(() => {
  if (expired.value) return 'bg-red-500'
  if (daysLeft.value <= 14) return 'bg-yellow-400 text-black'
  return 'bg-green-500 text-white'
})
</script>

<template>
  <span :class="['px-3 py-1 rounded-full text-sm font-medium', color]">
    {{ timeLeft }}
  </span>
</template>