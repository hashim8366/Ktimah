<template>
  <div v-if="stats" class="w-full">
    <div class="flex items-center gap-2 text-xs text-gray-400 mb-1">
      <span class="text-emerald-600 font-medium">{{ stats.completed }} completed</span>
      <span>·</span>
      <span class="text-yellow-600">{{ stats.reading }} reading</span>
      <span>·</span>
      <span>{{ stats.pending }} available</span>
    </div>
    <div class="w-full bg-gray-100 rounded-full h-1.5">
      <div
        class="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
        :style="{ width: `${progressPercent}%` }"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'

const props = defineProps({
  khatmahId: {
    type: String,
    required: true,
  },
})

const stats = ref(null)

const progressPercent = computed(() => {
  if (!stats.value || stats.value.total === 0) return 0
  return Math.round((stats.value.completed / stats.value.total) * 100)
})

onMounted(async () => {
  try {
    const { data, error } = await supabase
      .from('khatmah_parts')
      .select('status')
      .eq('khatmah_id', props.khatmahId)

    if (error) throw error

    const counts = { completed: 0, reading: 0, pending: 0, total: data.length }
    data.forEach((p) => {
      if (p.status in counts) counts[p.status]++
    })
    stats.value = counts
  } catch (err) {
    console.error('Failed to load progress:', err.message)
  }
})
</script>
